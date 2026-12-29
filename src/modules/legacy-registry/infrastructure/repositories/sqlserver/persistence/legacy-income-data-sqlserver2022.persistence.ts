import { Injectable, Logger } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import type { PaginatedResult } from '../../../../domain/contracts/legacy-citizen.repository.interface';
import type {
  ILegacyIncomeDataRepository,
  LegacyIncomeDataSyncLookup,
} from '../../../../domain/contracts/legacy-income-data.repository.interface';
import {
  LegacyIncomeData,
  UpdateLegacyIncomeDataPatch,
} from '../../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataHasDependenciesException } from '../../../../domain/exceptions/legacy-registry.exceptions';
import { LegacyIncomeDataFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { LegacyIncomeDataSqlAdapter } from '../../../adapters/legacy-income-data-sql.adapter';
import { LegacyTableSchemaGuard } from '../../../adapters/legacy-table-schema.guard';
import type { CountSqlRow } from '../../../interfaces/sql/legacy-citizen.sql.interface';
import type {
  GeneratedIdSqlRow,
  IdentityCheckSqlRow,
  LegacyIncomeDataSqlRow,
} from '../../../interfaces/sql/legacy-income-data.sql.interface';
import { LegacyIncomeDataSQLServer2000Queries } from '../queries/legacy-income-data-sqlserver2000.queries';
import { LegacyIncomeDataSQLServer2022Queries } from '../queries/legacy-income-data-sqlserver2022.queries';
import { SqlLiteralHelper } from '../queries/sql-literal.helper';

@Injectable()
export class LegacyIncomeDataSQLServer2022Persistence
  implements ILegacyIncomeDataRepository
{
  private readonly logger = new Logger(
    LegacyIncomeDataSQLServer2022Persistence.name,
  );
  private cachedIsIdentity: boolean | null = null;

  constructor(
    private readonly databaseService: DatabaseAbstract,
    private readonly schemaGuard: LegacyTableSchemaGuard,
  ) {}

  public async findAll(
    filter: LegacyIncomeDataFilter,
  ): Promise<PaginatedResult<LegacyIncomeData>> {
    const countQuery = LegacyIncomeDataSQLServer2022Queries.buildCountQuery(filter);
    const listQuery = LegacyIncomeDataSQLServer2022Queries.buildFindAllQuery(filter);

    const [countRows, dataRows] = await Promise.all([
      this.databaseService.query<CountSqlRow>(countQuery.sql, [
        ...countQuery.params,
      ]),
      this.databaseService.query<LegacyIncomeDataSqlRow>(listQuery.sql, [
        ...listQuery.params,
      ]),
    ]);

    return {
      items: LegacyIncomeDataSqlAdapter.toEntityList(dataRows),
      total: Number(countRows[0]?.total ?? 0),
      limit: filter.limit,
      offset: filter.offset,
    };
  }

  public async findById(codIngreso: number): Promise<LegacyIncomeData | null> {
    const { sql, params } =
      LegacyIncomeDataSQLServer2022Queries.buildFindByIdQuery(codIngreso);
    const rows = await this.databaseService.query<LegacyIncomeDataSqlRow>(sql, [
      ...params,
    ]);
    return rows.length > 0 ? LegacyIncomeDataSqlAdapter.toEntity(rows[0]) : null;
  }

  public async findBySyncIdentity(
    criteria: LegacyIncomeDataSyncLookup,
  ): Promise<LegacyIncomeData | null> {
    const query =
      LegacyIncomeDataSQLServer2022Queries.buildFindBySyncIdentityQuery(
        criteria,
      );
    if (!query) return null;
    const rows = await this.databaseService.query<LegacyIncomeDataSqlRow>(
      query.sql,
      [...query.params],
    );
    return rows.length > 0 ? LegacyIncomeDataSqlAdapter.toEntity(rows[0]) : null;
  }

  public async findByClientId(
    codClienteIngreso: string,
    filter: LegacyIncomeDataFilter,
  ): Promise<PaginatedResult<LegacyIncomeData>> {
    const scopedFilter = LegacyIncomeDataFilter.create({
      search: filter.search,
      codClienteIngreso,
      codTituloDatos: filter.codTituloDatos,
      claveCatastral: filter.claveCatastral,
      estadoIngreso: filter.estadoIngreso,
      tipoDeIngreso: filter.tipoDeIngreso,
      fechaIngresoFrom: filter.fechaIngresoFrom,
      fechaIngresoTo: filter.fechaIngresoTo,
      limit: filter.limit,
      offset: filter.offset,
    });
    return this.findAll(scopedFilter);
  }

  public async existsById(codIngreso: number): Promise<boolean> {
    const { sql, params } =
      LegacyIncomeDataSQLServer2022Queries.buildExistsByIdQuery(codIngreso);
    const rows = await this.databaseService.query<CountSqlRow>(sql, [
      ...params,
    ]);
    return Number(rows[0]?.total ?? 0) > 0;
  }

  public async create(incomeData: LegacyIncomeData): Promise<LegacyIncomeData> {
    const isIdentity = await this.isCodIngresoIdentity();
    let entityToInsert =
      await this.schemaGuard.sanitizeIncomeDataForInsert(incomeData);
    let generatedId = entityToInsert.codIngreso;

    if (!isIdentity && generatedId <= 0) {
      const nextRows = await this.databaseService.query<GeneratedIdSqlRow>(
        LegacyIncomeDataSQLServer2000Queries.buildNextIdQuery(),
      );
      generatedId = Number(nextRows[0]?.cod_ingreso ?? 1);
      entityToInsert = LegacyIncomeData.reconstitute({
        ...entityToInsert,
        codIngreso: generatedId,
      });
    }

    const { sql, params } =
      LegacyIncomeDataSQLServer2022Queries.buildInsertQuery(
        entityToInsert,
        !isIdentity,
      );

    this.logger.log(
      `🗄️ [SQLSERVER_2022][INSERT dbo.Datos_ingreso] isIdentity=${isIdentity} codIngreso=${generatedId} data=${JSON.stringify(entityToInsert)}`,
    );

    if (isIdentity) {
      const rows = await this.databaseService.query<GeneratedIdSqlRow>(sql, [
        ...params,
      ]);
      generatedId = Number(rows[0]?.cod_ingreso ?? 0);
    } else {
      await this.databaseService.execute(sql, [...params]);
    }

    const saved =
      generatedId > 0
        ? ((await this.findById(generatedId)) ??
          LegacyIncomeData.reconstitute({
            ...entityToInsert,
            codIngreso: generatedId,
          }))
        : entityToInsert;

    this.logger.log(
      `✅ [SQLSERVER_2022][INSERT dbo.Datos_ingreso] codIngreso=${saved.codIngreso} saved=${JSON.stringify(saved)}`,
    );
    return saved;
  }

  public async update(
    codIngreso: number,
    patch: UpdateLegacyIncomeDataPatch,
  ): Promise<LegacyIncomeData | null> {
    const safePatch =
      await this.schemaGuard.sanitizeIncomeDataPatchForUpdate(patch);
    if (Object.keys(safePatch).length === 0) {
      return this.findById(codIngreso);
    }

    const { sql, params } =
      LegacyIncomeDataSQLServer2022Queries.buildUpdateQuery(
        codIngreso,
        safePatch,
      );
    this.logger.log(
      `🗄️ [SQLSERVER_2022][UPDATE dbo.Datos_ingreso] codIngreso=${codIngreso} patch=${JSON.stringify(safePatch)}`,
    );
    const result = await this.databaseService.execute(sql, [...params]);
    if (result.affectedRows === 0) {
      this.logger.warn(
        `⚠️ [SQLSERVER_2022][UPDATE dbo.Datos_ingreso] codIngreso=${codIngreso} affectedRows=0`,
      );
      return null;
    }

    const saved = await this.findById(codIngreso);
    this.logger.log(
      `✅ [SQLSERVER_2022][UPDATE dbo.Datos_ingreso] codIngreso=${codIngreso} affectedRows=${result.affectedRows} saved=${JSON.stringify(saved)}`,
    );
    return saved;
  }

  public async delete(codIngreso: number): Promise<boolean> {
    const { sql, params } =
      LegacyIncomeDataSQLServer2022Queries.buildDeleteQuery(codIngreso);
    try {
      const result = await this.databaseService.execute(sql, [...params]);
      return result.affectedRows > 0;
    } catch (error: unknown) {
      if (SqlLiteralHelper.isForeignKeyViolation(error)) {
        throw new LegacyIncomeDataHasDependenciesException(codIngreso);
      }
      throw error;
    }
  }

  private async isCodIngresoIdentity(): Promise<boolean> {
    if (this.cachedIsIdentity !== null) return this.cachedIsIdentity;
    try {
      const rows = await this.databaseService.query<IdentityCheckSqlRow>(
        LegacyIncomeDataSQLServer2000Queries.buildCheckIdentityQuery(),
      );
      this.cachedIsIdentity = Number(rows[0]?.is_identity ?? 0) === 1;
      return this.cachedIsIdentity;
    } catch {
      this.cachedIsIdentity = true;
      return true;
    }
  }
}
