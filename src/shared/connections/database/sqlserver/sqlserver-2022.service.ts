import { ConnectionPool, Transaction, Request, config } from 'mssql';
import {
  DatabaseAbstract,
  IDatabaseClient,
  MutationResponse,
} from '../abstract/abstract.database';
import { RpcException } from '@nestjs/microservices';
import { environments } from '../../../../settings/environments/environments';
import { statusCode } from '../../../../settings/environments/status-code';

export class MSSQLClientWrapper implements IDatabaseClient {
  constructor(
    private readonly poolOrTransaction: ConnectionPool | Transaction,
  ) {}

  async query<T>(sql: string, params?: any[]): Promise<T[]> {
    const request = new Request(this.poolOrTransaction);
    let translatedSql = sql;

    if (params && params.length > 0) {
      params.forEach((param, idx) => {
        if (
          param &&
          typeof param === 'object' &&
          'name' in param &&
          'value' in param
        ) {
          request.input(param.name, param.value);
        } else {
          const paramName = `p${idx}`;
          request.input(paramName, param);
          translatedSql = translatedSql.replace('?', `@${paramName}`);
        }
      });
    }

    const result = await request.query<T>(translatedSql);
    return result.recordset;
  }

  async execute(sql: string, params?: any[]): Promise<MutationResponse> {
    const request = new Request(this.poolOrTransaction);
    let translatedSql = sql;
    if (params && params.length > 0) {
      params.forEach((param, idx) => {
        if (
          param &&
          typeof param === 'object' &&
          'name' in param &&
          'value' in param
        ) {
          request.input(param.name, param.value);
        } else {
          const paramName = `p${idx}`;
          request.input(paramName, param);
          translatedSql = translatedSql.replace('?', `@${paramName}`);
        }
      });
    }
    const result = await request.query(translatedSql);
    return {
      affectedRows: result.rowsAffected[0] || 0,
    };
  }

  async release(): Promise<void> {}
}

export class DatabaseServiceSQLServer2022 extends DatabaseAbstract {
  private pool: ConnectionPool;
  private isConnected: boolean = false;
  private connectPromise: Promise<void> | null = null;
  private readonly requestTimeoutMs = 120000;
  private readonly poolConfig: config;

  constructor() {
    super();
    this.poolConfig = {
      user: environments.DATABASE_USER,
      password: environments.DATABASE_PASSWORD,
      server: environments.DATABASE_HOST,
      database: environments.DATABASE_NAME,
      port: Number(environments.DATABASE_PORT),
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
      connectionTimeout: 5000,
      requestTimeout: this.requestTimeoutMs,
    };
    this.pool = this.createPool();
  }

  private createPool(): ConnectionPool {
    const pool = new ConnectionPool(this.poolConfig);
    pool.on('error', (err) => {
      console.error('❌ SQL Server 2022 Pool Error:', err?.message ?? err);
      this.isConnected = false;
    });
    return pool;
  }

  private isConnectionLostError(error: any): boolean {
    const code = String(error?.code ?? '').toUpperCase();
    return (
      code === 'ECONNRESET' ||
      code === 'ESOCKET' ||
      code === 'ECONNCLOSED' ||
      code === 'ENOTOPEN' ||
      code === 'ETIMEOUT'
    );
  }

  public async connect(): Promise<void> {
    if (this.isConnected && this.pool.connected) return;
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = (async () => {
      try {
        if (!this.pool.connected) {
          this.pool = this.createPool();
        }
        await this.pool.connect();
        this.isConnected = true;
        console.log('🛢️ Connected to SQL Server 2022');
      } catch (error) {
        console.error(
          '❌ SQL Server 2022 Connection Failed (Non-fatal at startup):',
          error?.message ?? error,
        );
        this.isConnected = false;
      } finally {
        this.connectPromise = null;
      }
    })();

    return this.connectPromise;
  }

  private async ensureConnected(): Promise<void> {
    if (!this.isConnected || !this.pool.connected) {
      await this.connect();
      if (!this.isConnected || !this.pool.connected) {
        throw new RpcException({
          statusCode: statusCode.SERVICE_UNAVAILABLE,
          message: 'SQL Server 2022 is down',
        });
      }
    }
  }

  public async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    await this.ensureConnected();
    try {
      const client = new MSSQLClientWrapper(this.pool);
      return await client.query<T>(sql, params);
    } catch (error) {
      if (this.isConnectionLostError(error)) {
        this.isConnected = false;
      }
      throw error;
    }
  }

  public async execute(
    sql: string,
    params: any[] = [],
  ): Promise<MutationResponse> {
    await this.ensureConnected();
    try {
      const client = new MSSQLClientWrapper(this.pool);
      return await client.execute(sql, params);
    } catch (error) {
      if (this.isConnectionLostError(error)) {
        this.isConnected = false;
      }
      throw error;
    }
  }

  public async transaction<T>(
    operations: (client: IDatabaseClient) => Promise<T>,
  ): Promise<T> {
    await this.ensureConnected();
    const transaction = new Transaction(this.pool);
    try {
      await transaction.begin();
      const wrapper = new MSSQLClientWrapper(transaction);
      const result = await operations(wrapper);
      await transaction.commit();
      return result;
    } catch (error) {
      await transaction.rollback().catch(() => {});
      if (this.isConnectionLostError(error)) {
        this.isConnected = false;
      }
      throw new RpcException({
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
        message: error?.message ?? 'Transaction failed',
      });
    }
  }

  public async getClient(): Promise<IDatabaseClient> {
    await this.ensureConnected();
    return new MSSQLClientWrapper(this.pool);
  }

  public async close(): Promise<void> {
    await this.pool.close().catch(() => {});
    this.isConnected = false;
  }
}
