import { Injectable, Logger } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import {
  ILegacyCitizenRepository,
  PaginatedResult,
} from '../../../../domain/contracts/legacy-citizen.repository.interface';
import {
  LegacyCitizen,
  UpdateLegacyCitizenPatch,
} from '../../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenHasConnectionsException } from '../../../../domain/exceptions/legacy-registry.exceptions';
import { LegacyCitizenFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { LegacyCitizenSqlAdapter } from '../../../adapters/legacy-citizen-sql.adapter';
import { LegacyTableSchemaGuard } from '../../../adapters/legacy-table-schema.guard';
import type {
  CountSqlRow,
  LegacyCitizenSqlRow,
} from '../../../interfaces/sql/legacy-citizen.sql.interface';
import { LegacyCitizenSQLServer2022Queries } from '../queries/legacy-citizen-sqlserver2022.queries';
import { SqlLiteralHelper } from '../queries/sql-literal.helper';

@Injectable()
export class LegacyCitizenSQLServer2022Persistence implements ILegacyCitizenRepository {
  private readonly logger = new Logger(
    LegacyCitizenSQLServer2022Persistence.name,
  );

  constructor(
    private readonly databaseService: DatabaseAbstract,
    private readonly schemaGuard: LegacyTableSchemaGuard,
  ) {}

  public async findAll(
    filter: LegacyCitizenFilter,
  ): Promise<PaginatedResult<LegacyCitizen>> {
    const countQuery =
      LegacyCitizenSQLServer2022Queries.buildCountQuery(filter);
    const listQuery =
      LegacyCitizenSQLServer2022Queries.buildFindAllQuery(filter);

    const [countRows, dataRows] = await Promise.all([
      this.databaseService.query<CountSqlRow>(countQuery.sql, [
        ...countQuery.params,
      ]),
      this.databaseService.query<LegacyCitizenSqlRow>(listQuery.sql, [
        ...listQuery.params,
      ]),
    ]);

    return {
      items: LegacyCitizenSqlAdapter.toEntityList(dataRows),
      total: Number(countRows[0]?.total ?? 0),
      limit: filter.limit,
      offset: filter.offset,
    };
  }

  public async findById(cedula: string): Promise<LegacyCitizen | null> {
    const { sql, params } =
      LegacyCitizenSQLServer2022Queries.buildFindByIdQuery(cedula);
    const rows = await this.databaseService.query<LegacyCitizenSqlRow>(sql, [
      ...params,
    ]);
    return rows.length > 0 ? LegacyCitizenSqlAdapter.toEntity(rows[0]) : null;
  }

  public async existsById(cedula: string): Promise<boolean> {
    const { sql, params } =
      LegacyCitizenSQLServer2022Queries.buildExistsByIdQuery(cedula);
    const rows = await this.databaseService.query<CountSqlRow>(sql, [
      ...params,
    ]);
    return Number(rows[0]?.total ?? 0) > 0;
  }

  public async create(citizen: LegacyCitizen): Promise<LegacyCitizen> {
    const safeCitizen =
      await this.schemaGuard.sanitizeCitizenForInsert(citizen);
    const { sql, params } =
      LegacyCitizenSQLServer2022Queries.buildInsertQuery(safeCitizen);
    this.logger.log(
      `🗄️ [SQLSERVER_2022][INSERT dbo.CIUDADANO] cedula=${safeCitizen.cedula} data=${JSON.stringify(safeCitizen)}`,
    );
    const result = await this.databaseService.execute(sql, [...params]);
    const saved = (await this.findById(safeCitizen.cedula)) ?? safeCitizen;
    this.logger.log(
      `✅ [SQLSERVER_2022][INSERT dbo.CIUDADANO] cedula=${safeCitizen.cedula} affectedRows=${result.affectedRows} saved=${JSON.stringify(saved)}`,
    );
    return saved;
  }

  public async update(
    cedula: string,
    patch: UpdateLegacyCitizenPatch,
  ): Promise<LegacyCitizen | null> {
    const safePatch =
      await this.schemaGuard.sanitizeCitizenPatchForUpdate(patch);
    if (Object.keys(safePatch).length === 0) {
      return this.findById(cedula);
    }
    const { sql, params } = LegacyCitizenSQLServer2022Queries.buildUpdateQuery(
      cedula,
      safePatch,
    );
    this.logger.log(
      `🗄️ [SQLSERVER_2022][UPDATE dbo.CIUDADANO] cedula=${cedula} patch=${JSON.stringify(safePatch)}`,
    );
    const result = await this.databaseService.execute(sql, [...params]);
    if (result.affectedRows === 0) {
      this.logger.warn(
        `⚠️ [SQLSERVER_2022][UPDATE dbo.CIUDADANO] cedula=${cedula} affectedRows=0`,
      );
      return null;
    }
    const saved = await this.findById(cedula);
    this.logger.log(
      `✅ [SQLSERVER_2022][UPDATE dbo.CIUDADANO] cedula=${cedula} affectedRows=${result.affectedRows} saved=${JSON.stringify(saved)}`,
    );
    return saved;
  }

  public async delete(cedula: string): Promise<boolean> {
    const { sql, params } =
      LegacyCitizenSQLServer2022Queries.buildDeleteQuery(cedula);
    try {
      const result = await this.databaseService.execute(sql, [...params]);
      return result.affectedRows > 0;
    } catch (error) {
      if (SqlLiteralHelper.isForeignKeyViolation(error)) {
        throw new LegacyCitizenHasConnectionsException(cedula, 1);
      }
      throw error;
    }
  }
}
