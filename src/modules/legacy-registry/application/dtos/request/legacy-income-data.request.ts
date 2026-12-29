import type {
  CreateLegacyIncomeDataProps,
  UpdateLegacyIncomeDataPatch,
} from '../../../domain/entities/legacy-income-data.entity';
import type { LegacyIncomeDataFilterInput } from '../../../domain/value-objects/pagination-filter.vo';

export type FindLegacyIncomeDataRequest = LegacyIncomeDataFilterInput;

export interface LegacyIncomeDataIdRequest {
  readonly codIngreso: number | string;
}

export interface LegacyIncomeDataByClientRequest extends LegacyIncomeDataFilterInput {
  readonly codClienteIngreso: string;
}

export type CreateLegacyIncomeDataRequest = CreateLegacyIncomeDataProps;

export interface UpdateLegacyIncomeDataRequest {
  readonly codIngreso: number | string;
  readonly data: UpdateLegacyIncomeDataPatch;
}
