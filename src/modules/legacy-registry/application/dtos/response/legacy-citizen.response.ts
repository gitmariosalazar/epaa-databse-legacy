import type { LegacyCitizenProps } from '../../../domain/entities/legacy-citizen.entity';

export type LegacyCitizenResponse = LegacyCitizenProps;

export interface PaginatedLegacyCitizensResponse {
  readonly items: readonly LegacyCitizenResponse[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}

export interface DeleteLegacyRecordResponse {
  readonly deleted: boolean;
  readonly identifier: string;
}
