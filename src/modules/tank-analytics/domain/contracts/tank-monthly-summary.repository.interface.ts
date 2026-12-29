import { TankMonthlySummaryModel } from '../schemas/model/tank-monthly-summary.model';
import { TankAnalyticsFilter } from '../value-objects/tank-analytics-filter.vo';

export const TANK_MONTHLY_SUMMARY_REPOSITORY = Symbol(
  'TANK_MONTHLY_SUMMARY_REPOSITORY',
);

export interface ITankMonthlySummaryRepository {
  findMonthlySummary(
    filter: TankAnalyticsFilter,
  ): Promise<TankMonthlySummaryModel[]>;
}
