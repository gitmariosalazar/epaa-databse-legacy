import { Injectable } from '@nestjs/common';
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
import type {
  CountSqlRow,
  LegacyCitizenSqlRow,
} from '../../../interfaces/sql/legacy-citizen.sql.interface';
import { LegacyCitizenSQLServer2022Queries } from '../queries/legacy-citizen-sqlserver2022.queries';
import { SqlLiteralHelper } from '../queries/sql-literal.helper';

@Injectable()
export class LegacyCitizenSQLServer2022Persistence implements ILegacyCitizenRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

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
    const { sql, params } =
      LegacyCitizenSQLServer2022Queries.buildInsertQuery(citizen);
    await this.databaseService.execute(sql, [...params]);
    return (await this.findById(citizen.cedula)) ?? citizen;
  }

  public async update(
    cedula: string,
    patch: UpdateLegacyCitizenPatch,
  ): Promise<LegacyCitizen | null> {
    const { sql, params } = LegacyCitizenSQLServer2022Queries.buildUpdateQuery(
      cedula,
      patch,
    );
    const result = await this.databaseService.execute(sql, [...params]);
    if (result.affectedRows === 0) {
      return null;
    }
    return this.findById(cedula);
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
