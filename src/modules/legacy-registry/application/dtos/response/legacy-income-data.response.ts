import type { LegacyIncomeDataProps } from '../../../domain/entities/legacy-income-data.entity';

export type LegacyIncomeDataResponse = LegacyIncomeDataProps;

export interface PaginatedLegacyIncomeDataResponse {
  readonly items: readonly LegacyIncomeDataResponse[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}
