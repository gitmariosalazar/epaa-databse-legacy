import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ITankMonthlySummaryRepository } from '../../../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankMonthlySummaryModel } from '../../../../domain/schemas/model/tank-monthly-summary.model';
import { TankAnalyticsFilter } from '../../../../domain/value-objects/tank-analytics-filter.vo';
import { TankMonthlySummarySqlAdapter } from '../../../adapters/tank-monthly-summary-sql.adapter';
import { TankMonthlySummarySqlRow } from '../../../interfaces/sql/tank-monthly-summary.sql.interface';
import { TankAnalyticsSQLServer2022Queries } from '../queries/tank-analytics-sqlserver2022.queries';

@Injectable()
export class TankMonthlySummarySQLServer2022Persistence implements ITankMonthlySummaryRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findMonthlySummary(
    filter: TankAnalyticsFilter,
  ): Promise<TankMonthlySummaryModel[]> {
    const { sql, params } =
      TankAnalyticsSQLServer2022Queries.buildMonthlySummaryQuery(filter);
    const rows = await this.databaseService.query<TankMonthlySummarySqlRow>(
      sql,
      [...params],
    );

    return TankMonthlySummarySqlAdapter.toModelList(rows);
  }
}
