import {
  LegacyCitizen,
  UpdateLegacyCitizenPatch,
} from '../entities/legacy-citizen.entity';
import { LegacyCitizenFilter } from '../value-objects/pagination-filter.vo';

export const LEGACY_CITIZEN_REPOSITORY = Symbol('LEGACY_CITIZEN_REPOSITORY');

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}

/** ISP: Contrato segregado de lectura para `dbo.CIUDADANO` */
export interface ILegacyCitizenReadRepository {
  findAll(filter: LegacyCitizenFilter): Promise<PaginatedResult<LegacyCitizen>>;
  findById(cedula: string): Promise<LegacyCitizen | null>;
  existsById(cedula: string): Promise<boolean>;
}

/** ISP: Contrato segregado de escritura para `dbo.CIUDADANO` */
export interface ILegacyCitizenWriteRepository {
  create(citizen: LegacyCitizen): Promise<LegacyCitizen>;
  update(
    cedula: string,
    patch: UpdateLegacyCitizenPatch,
  ): Promise<LegacyCitizen | null>;
  delete(cedula: string): Promise<boolean>;
}

export interface ILegacyCitizenRepository
  extends ILegacyCitizenReadRepository, ILegacyCitizenWriteRepository {}
