import type {
  CreateLegacyConnectionProps,
  UpdateLegacyConnectionPatch,
} from '../../../domain/entities/legacy-connection.entity';
import type { LegacyConnectionFilterInput } from '../../../domain/value-objects/pagination-filter.vo';

export type FindLegacyConnectionsRequest = LegacyConnectionFilterInput;

export interface LegacyConnectionKeyRequest {
  readonly claveCatastral: string;
}

export interface LegacyConnectionsByCitizenRequest {
  readonly cedula: string;
}

export type CreateLegacyConnectionRequest = CreateLegacyConnectionProps;

export interface UpdateLegacyConnectionRequest {
  readonly claveCatastral: string;
  readonly data: UpdateLegacyConnectionPatch;
}
