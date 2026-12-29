import type { LegacyConnectionProps } from '../../../domain/entities/legacy-connection.entity';

export type LegacyConnectionResponse = LegacyConnectionProps;

export interface PaginatedLegacyConnectionsResponse {
  readonly items: readonly LegacyConnectionResponse[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}
