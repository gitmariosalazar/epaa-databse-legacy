import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtKpiRepository } from '../../../../domain/contracts/condoned-debt-kpi.repository.interface';
import { CondonedDebtKpiSummaryModel } from '../../../../domain/schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtFilter } from '../../../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import { CondonedDebtKpiSummarySqlRow } from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2000Queries } from '../queries/condoned-debt-sqlserver2000.queries';

@Injectable()
export class CondonedDebtKpiSQLServer2000Persistence implements ICondonedDebtKpiRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findKpiSummary(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtKpiSummaryModel> {
    const query = CondonedDebtSQLServer2000Queries.buildKpiSummaryQuery(filter);
    const rows =
      await this.databaseService.query<CondonedDebtKpiSummarySqlRow>(query);

    return CondonedDebtSqlAdapter.toKpiSummaryModel(rows[0]);
  }
}
