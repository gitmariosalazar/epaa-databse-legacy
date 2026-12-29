import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import {
  LegacyCitizen,
  UpdateLegacyCitizenPatch,
} from '../../../domain/entities/legacy-citizen.entity';
import type { CreateLegacyCitizenRequest } from '../../dtos/request/legacy-citizen.request';
import type { LegacyCitizenResponse } from '../../dtos/response/legacy-citizen.response';
import { LegacyCitizenMapper } from '../../mappers/legacy-citizen.mapper';

/**
 * UpsertLegacyCitizenUseCase — Sincronización idempotente (SRP + DIP)
 *
 * Recibe eventos de sincronización desde `clients` y `companies` (PostgreSQL)
 * y aplica INSERT o UPDATE parcial sobre `dbo.CIUDADANO` en el motor activo
 * (SQL Server 2000 o SQL Server 2022 según `DATABASE_TYPE`).
 */
@Injectable()
export class UpsertLegacyCitizenUseCase {
  private readonly logger = new Logger(UpsertLegacyCitizenUseCase.name);

  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
  ) {}

  public async execute(
    request: CreateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    const cedula = LegacyCitizen.normalizeCedula(request?.cedula);
    const exists = await this.citizenRepository.existsById(cedula);

    if (exists) {
      const partialPatch = this.extractPartialUpdate(request);
      if (Object.keys(partialPatch).length === 0) {
        const current = await this.citizenRepository.findById(cedula);
        if (current) {
          this.logger.log(
            `⏭️ [SYNC -> LEGACY] No changes to update dbo.CIUDADANO CED_IDENT_CIUDADANO=${cedula} current=${JSON.stringify(LegacyCitizenMapper.toResponse(current))}`,
          );
          return LegacyCitizenMapper.toResponse(current);
        }
      } else {
        const validatedPatch = LegacyCitizen.validateUpdatePatch(partialPatch);
        this.logger.log(
          `🔄 [SYNC -> LEGACY] Updating dbo.CIUDADANO CED_IDENT_CIUDADANO=${cedula} patch=${JSON.stringify(validatedPatch)}`,
        );
        const updated = await this.citizenRepository.update(
          cedula,
          validatedPatch,
        );
        if (updated) {
          const response = LegacyCitizenMapper.toResponse(updated);
          this.logger.log(
            `🔄 [SYNC -> LEGACY] Updated dbo.CIUDADANO CED_IDENT_CIUDADANO=${cedula} result=${JSON.stringify(response)}`,
          );
          return response;
        }
      }
    }

    const citizen = LegacyCitizen.createNew({
      ...request,
      cedula,
      apellidos: request?.apellidos?.trim() || 'SIN APELLIDO',
      nombres: request?.nombres?.trim() || 'SIN NOMBRE',
    });
    this.logger.log(
      `➕ [SYNC -> LEGACY] Creating dbo.CIUDADANO CED_IDENT_CIUDADANO=${cedula} data=${JSON.stringify(LegacyCitizenMapper.toResponse(citizen))}`,
    );
    const created = await this.citizenRepository.create(citizen);
    const response = LegacyCitizenMapper.toResponse(created);
    this.logger.log(
      `✅ [SYNC -> LEGACY] Created dbo.CIUDADANO CED_IDENT_CIUDADANO=${cedula} result=${JSON.stringify(response)}`,
    );
    return response;
  }

  private extractPartialUpdate(
    request: CreateLegacyCitizenRequest,
  ): UpdateLegacyCitizenPatch {
    const patch: Record<string, unknown> = {};
    const copyIfDefined = <K extends keyof UpdateLegacyCitizenPatch>(
      key: K,
      value: UpdateLegacyCitizenPatch[K] | undefined,
    ) => {
      if (value !== undefined) {
        patch[key] = value;
      }
    };

    if (request.apellidos?.trim())
      copyIfDefined('apellidos', request.apellidos);
    if (request.nombres?.trim()) copyIfDefined('nombres', request.nombres);
    copyIfDefined('canton', request.canton);
    copyIfDefined('ciudadDomicilio', request.ciudadDomicilio);
    copyIfDefined('direccionDomicilio', request.direccionDomicilio);
    copyIfDefined('telefono', request.telefono);
    copyIfDefined('celular', request.celular);
    copyIfDefined('email', request.email);
    copyIfDefined('fechaNacimiento', request.fechaNacimiento);
    copyIfDefined('estadoCivil', request.estadoCivil);
    copyIfDefined('pais', request.pais);
    copyIfDefined('vecino', request.vecino);
    copyIfDefined('bloqueado', request.bloqueado);
    copyIfDefined('sexo', request.sexo);
    copyIfDefined('conyuge', request.conyuge);
    copyIfDefined('fallecido', request.fallecido);
    copyIfDefined('numeroCargasFamiliares', request.numeroCargasFamiliares);
    copyIfDefined('profesion', request.profesion);
    copyIfDefined('celular2', request.celular2);
    copyIfDefined('tipoIdentificacion', request.tipoIdentificacion);

    return patch;
  }
}
