import type {
  CreateLegacyCitizenProps,
  UpdateLegacyCitizenPatch,
} from '../../../domain/entities/legacy-citizen.entity';
import type { LegacyCitizenFilterInput } from '../../../domain/value-objects/pagination-filter.vo';

export type FindLegacyCitizensRequest = LegacyCitizenFilterInput;

export interface LegacyCitizenIdRequest {
  readonly cedula: string;
}

export type CreateLegacyCitizenRequest = CreateLegacyCitizenProps;

export interface UpdateLegacyCitizenRequest {
  readonly cedula: string;
  readonly data: UpdateLegacyCitizenPatch;
}
