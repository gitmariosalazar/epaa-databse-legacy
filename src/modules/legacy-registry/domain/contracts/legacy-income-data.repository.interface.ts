import type { PaginatedResult } from './legacy-citizen.repository.interface';
import type {
  LegacyIncomeData,
  UpdateLegacyIncomeDataPatch,
} from '../entities/legacy-income-data.entity';
import type { LegacyIncomeDataFilter } from '../value-objects/pagination-filter.vo';

export const LEGACY_INCOME_DATA_REPOSITORY = Symbol(
  'LEGACY_INCOME_DATA_REPOSITORY',
);

export interface LegacyIncomeDataSyncLookup {
  readonly codClienteIngreso: string;
  readonly codTituloDatos: string;
  readonly numeroFacturaSerie?: string | null;
  readonly numTramite?: string | null;
}

export interface ILegacyIncomeDataRepository {
  findAll(
    filter: LegacyIncomeDataFilter,
  ): Promise<PaginatedResult<LegacyIncomeData>>;
  findById(codIngreso: number): Promise<LegacyIncomeData | null>;
  findBySyncIdentity(
    criteria: LegacyIncomeDataSyncLookup,
  ): Promise<LegacyIncomeData | null>;
  findByClientId(
    codClienteIngreso: string,
    filter: LegacyIncomeDataFilter,
  ): Promise<PaginatedResult<LegacyIncomeData>>;
  existsById(codIngreso: number): Promise<boolean>;
  create(incomeData: LegacyIncomeData): Promise<LegacyIncomeData>;
  update(
    codIngreso: number,
    patch: UpdateLegacyIncomeDataPatch,
  ): Promise<LegacyIncomeData | null>;
  delete(codIngreso: number): Promise<boolean>;
}
