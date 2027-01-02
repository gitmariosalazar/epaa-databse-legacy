import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtBreakdownRepository } from '../../../../domain/contracts/condoned-debt-breakdown.repository.interface';
import { CondonedDebtAgingBucketModel } from '../../../../domain/schemas/model/condoned-debt-aging-bucket.model';
import { CondonedDebtYearlyBreakdownModel } from '../../../../domain/schemas/model/condoned-debt-yearly-breakdown.model';
import { CondonedDebtFilter } from '../../../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import {
  CondonedDebtAgingBucketSqlRow,
  CondonedDebtYearlyBreakdownSqlRow,
} from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2022Queries } from '../queries/condoned-debt-sqlserver2022.queries';

@Injectable()
export class CondonedDebtBreakdownSQLServer2022Persistence implements ICondonedDebtBreakdownRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findYearlyBreakdown(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtYearlyBreakdownModel[]> {
    const { sql, params } =
      CondonedDebtSQLServer2022Queries.buildYearlyBreakdownQuery(filter);
    const rows =
      await this.databaseService.query<CondonedDebtYearlyBreakdownSqlRow>(sql, [
        ...params,
      ]);

    return CondonedDebtSqlAdapter.toYearlyBreakdownModelList(rows);
  }

  public async findAgingBuckets(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtAgingBucketModel[]> {
    const { sql, params } =
      CondonedDebtSQLServer2022Queries.buildAgingBucketsQuery(filter);
    const rows =
      await this.databaseService.query<CondonedDebtAgingBucketSqlRow>(sql, [
        ...params,
      ]);

    return CondonedDebtSqlAdapter.toAgingBucketModelList(rows);
  }
}
