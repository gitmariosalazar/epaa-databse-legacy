import { CondonedDebtAgingBucketModel } from '../schemas/model/condoned-debt-aging-bucket.model';
import { CondonedDebtYearlyBreakdownModel } from '../schemas/model/condoned-debt-yearly-breakdown.model';
import { CondonedDebtFilter } from '../value-objects/condoned-debt-filter.vo';

export const CONDONED_DEBT_BREAKDOWN_REPOSITORY = Symbol(
  'CONDONED_DEBT_BREAKDOWN_REPOSITORY',
);

export interface ICondonedDebtBreakdownRepository {
  findYearlyBreakdown(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtYearlyBreakdownModel[]>;
  findAgingBuckets(
    filter: CondonedDebtFilter,
  ): Promise<CondonedDebtAgingBucketModel[]>;
}
