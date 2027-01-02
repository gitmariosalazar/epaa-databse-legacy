import { CondonedDebtKpiSummaryModel } from '../schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtFilter } from '../value-objects/condoned-debt-filter.vo';

export const CONDONED_DEBT_KPI_REPOSITORY = Symbol(
  'CONDONED_DEBT_KPI_REPOSITORY',
);

export interface ICondonedDebtKpiRepository {
  findKpiSummary(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtKpiSummaryModel>;
}
