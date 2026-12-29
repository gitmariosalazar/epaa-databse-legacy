import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import type { PaginatedResult } from '../../../../domain/contracts/legacy-citizen.repository.interface';
import { ILegacyConnectionRepository } from '../../../../domain/contracts/legacy-connection.repository.interface';
import {
  LegacyConnection,
  UpdateLegacyConnectionPatch,
} from '../../../../domain/entities/legacy-connection.entity';
import { LegacyConnectionHasDependenciesException } from '../../../../domain/exceptions/legacy-registry.exceptions';
import { LegacyConnectionFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { LegacyConnectionSqlAdapter } from '../../../adapters/legacy-connection-sql.adapter';
import type { CountSqlRow } from '../../../interfaces/sql/legacy-citizen.sql.interface';
import type { LegacyConnectionSqlRow } from '../../../interfaces/sql/legacy-connection.sql.interface';
import { LegacyConnectionSQLServer2022Queries } from '../queries/legacy-connection-sqlserver2022.queries';
import { SqlLiteralHelper } from '../queries/sql-literal.helper';

@Injectable()
export class LegacyConnectionSQLServer2022Persistence implements ILegacyConnectionRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findAll(
    filter: LegacyConnectionFilter,
  ): Promise<PaginatedResult<LegacyConnection>> {
    const countQuery =
      LegacyConnectionSQLServer2022Queries.buildCountQuery(filter);
    const listQuery =
      LegacyConnectionSQLServer2022Queries.buildFindAllQuery(filter);

    const [countRows, dataRows] = await Promise.all([
      this.databaseService.query<CountSqlRow>(countQuery.sql, [
        ...countQuery.params,
      ]),
      this.databaseService.query<LegacyConnectionSqlRow>(listQuery.sql, [
        ...listQuery.params,
      ]),
    ]);

    return {
      items: LegacyConnectionSqlAdapter.toEntityList(dataRows),
      total: Number(countRows[0]?.total ?? 0),
      limit: filter.limit,
      offset: filter.offset,
    };
  }

  public async findByCadastralKey(
    claveCatastral: string,
  ): Promise<LegacyConnection | null> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildFindByCadastralKeyQuery(
        claveCatastral,
      );
    const rows = await this.databaseService.query<LegacyConnectionSqlRow>(sql, [
      ...params,
    ]);
    return rows.length > 0
      ? LegacyConnectionSqlAdapter.toEntity(rows[0])
      : null;
  }

  public async findByCitizenId(
    cedula: string,
  ): Promise<readonly LegacyConnection[]> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildFindByCitizenIdQuery(cedula);
    const rows = await this.databaseService.query<LegacyConnectionSqlRow>(sql, [
      ...params,
    ]);
    return LegacyConnectionSqlAdapter.toEntityList(rows);
  }

  public async existsByCadastralKeyOrSectorAccount(
    claveCatastral: string,
    sector: number,
    cuenta: number,
  ): Promise<boolean> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildExistsQuery(
        claveCatastral,
        sector,
        cuenta,
      );
    const rows = await this.databaseService.query<CountSqlRow>(sql, [
      ...params,
    ]);
    return Number(rows[0]?.total ?? 0) > 0;
  }

  public async countByCitizenId(cedula: string): Promise<number> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildCountByCitizenIdQuery(cedula);
    const rows = await this.databaseService.query<CountSqlRow>(sql, [
      ...params,
    ]);
    return Number(rows[0]?.total ?? 0);
  }

  public async create(connection: LegacyConnection): Promise<LegacyConnection> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildInsertQuery(connection);
    await this.databaseService.execute(sql, [...params]);
    return (
      (await this.findByCadastralKey(connection.claveCatastral)) ?? connection
    );
  }

  public async update(
    claveCatastral: string,
    patch: UpdateLegacyConnectionPatch,
  ): Promise<LegacyConnection | null> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildUpdateQuery(
        claveCatastral,
        patch,
      );
    const result = await this.databaseService.execute(sql, [...params]);
    if (result.affectedRows === 0) {
      return null;
    }
    return this.findByCadastralKey(claveCatastral);
  }

  public async delete(claveCatastral: string): Promise<boolean> {
    const { sql, params } =
      LegacyConnectionSQLServer2022Queries.buildDeleteQuery(claveCatastral);
    try {
      const result = await this.databaseService.execute(sql, [...params]);
      return result.affectedRows > 0;
    } catch (error) {
      if (SqlLiteralHelper.isForeignKeyViolation(error)) {
        throw new LegacyConnectionHasDependenciesException(claveCatastral);
      }
      throw error;
    }
  }
}
