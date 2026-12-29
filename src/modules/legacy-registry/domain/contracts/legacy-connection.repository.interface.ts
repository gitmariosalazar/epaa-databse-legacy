import {
  LegacyConnection,
  UpdateLegacyConnectionPatch,
} from '../entities/legacy-connection.entity';
import { LegacyConnectionFilter } from '../value-objects/pagination-filter.vo';
import type { PaginatedResult } from './legacy-citizen.repository.interface';

export const LEGACY_CONNECTION_REPOSITORY = Symbol(
  'LEGACY_CONNECTION_REPOSITORY',
);

/** ISP: Contrato segregado de lectura para `dbo.AP_ACOMETIDAS` */
export interface ILegacyConnectionReadRepository {
  findAll(
    filter: LegacyConnectionFilter,
  ): Promise<PaginatedResult<LegacyConnection>>;
  findByCadastralKey(claveCatastral: string): Promise<LegacyConnection | null>;
  findByCitizenId(cedula: string): Promise<readonly LegacyConnection[]>;
  existsByCadastralKeyOrSectorAccount(
    claveCatastral: string,
    sector: number,
    cuenta: number,
  ): Promise<boolean>;
  countByCitizenId(cedula: string): Promise<number>;
}

/** ISP: Contrato segregado de escritura para `dbo.AP_ACOMETIDAS` */
export interface ILegacyConnectionWriteRepository {
  create(connection: LegacyConnection): Promise<LegacyConnection>;
  update(
    claveCatastral: string,
    patch: UpdateLegacyConnectionPatch,
  ): Promise<LegacyConnection | null>;
  delete(claveCatastral: string): Promise<boolean>;
}

export interface ILegacyConnectionRepository
  extends ILegacyConnectionReadRepository, ILegacyConnectionWriteRepository {}
