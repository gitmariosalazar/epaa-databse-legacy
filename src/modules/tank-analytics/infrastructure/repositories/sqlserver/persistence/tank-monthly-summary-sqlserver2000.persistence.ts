import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ITankMonthlySummaryRepository } from '../../../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankMonthlySummaryModel } from '../../../../domain/schemas/model/tank-monthly-summary.model';
import { TankAnalyticsFilter } from '../../../../domain/value-objects/tank-analytics-filter.vo';
import { TankMonthlySummarySqlAdapter } from '../../../adapters/tank-monthly-summary-sql.adapter';
import { TankMonthlySummarySqlRow } from '../../../interfaces/sql/tank-monthly-summary.sql.interface';
import { TankAnalyticsSQLServer2000Queries } from '../queries/tank-analytics-sqlserver2000.queries';

@Injectable()
export class TankMonthlySummarySQLServer2000Persistence implements ITankMonthlySummaryRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findMonthlySummary(
    filter: TankAnalyticsFilter,
  ): Promise<TankMonthlySummaryModel[]> {
    const query =
      TankAnalyticsSQLServer2000Queries.buildMonthlySummaryQuery(filter);
    const rows =
      await this.databaseService.query<TankMonthlySummarySqlRow>(query);

    return TankMonthlySummarySqlAdapter.toModelList(rows);
  }
}
