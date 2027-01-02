import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtKpiRepository } from '../../../../domain/contracts/condoned-debt-kpi.repository.interface';
import { CondonedDebtKpiSummaryModel } from '../../../../domain/schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtFilter } from '../../../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import { CondonedDebtKpiSummarySqlRow } from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2022Queries } from '../queries/condoned-debt-sqlserver2022.queries';

@Injectable()
export class CondonedDebtKpiSQLServer2022Persistence implements ICondonedDebtKpiRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findKpiSummary(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtKpiSummaryModel> {
    const { sql, params } =
      CondonedDebtSQLServer2022Queries.buildKpiSummaryQuery(filter);
    const rows = await this.databaseService.query<CondonedDebtKpiSummarySqlRow>(
      sql,
      [...params],
    );

    return CondonedDebtSqlAdapter.toKpiSummaryModel(rows[0]);
  }
}
