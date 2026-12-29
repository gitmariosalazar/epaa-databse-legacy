import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import {
  ILegacyConnectionRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import {
  LegacyConnection,
  UpdateLegacyConnectionPatch,
} from '../../../domain/entities/legacy-connection.entity';
import type { CreateLegacyConnectionRequest } from '../../dtos/request/legacy-connection.request';
import type { LegacyConnectionResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

export interface SyncLegacyConnectionRequest extends CreateLegacyConnectionRequest {
  readonly citizenFallbackApellidos?: string | null;
  readonly citizenFallbackNombres?: string | null;
}

/**
 * UpsertLegacyConnectionUseCase — Sincronización idempotente (SRP + DIP)
 *
 * Recibe eventos de sincronización desde `connection` (CRUD y procesos BPMN)
 * y aplica INSERT o UPDATE parcial sobre `dbo.AP_ACOMETIDAS` en el motor activo
 * (SQL Server 2000 o SQL Server 2022 según `DATABASE_TYPE`).
 */
@Injectable()
export class UpsertLegacyConnectionUseCase {
  private readonly logger = new Logger(UpsertLegacyConnectionUseCase.name);

  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionRepository,
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
  ) {}

  public async execute(
    request: SyncLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    const derivedKey =
      request?.claveCatastral?.trim() ||
      (request?.sector && request?.cuenta
        ? `${request.sector}-${request.cuenta}`
        : '');
    const claveCatastral = LegacyConnection.normalizeCadastralKey(derivedKey);

    // Garantizar integridad referencial si la acometida llega antes que el evento de ciudadano
    if (request?.cedulaCiudadano?.trim()) {
      const cedula = LegacyCitizen.normalizeCedula(request.cedulaCiudadano);
      const citizenExists = await this.citizenRepository.existsById(cedula);
      if (!citizenExists) {
        const stubCitizen = LegacyCitizen.createNew({
          cedula,
          apellidos: request.citizenFallbackApellidos?.trim() || 'SIN APELLIDO',
          nombres: request.citizenFallbackNombres?.trim() || 'SIN NOMBRE',
          direccionDomicilio: request.direccion ?? null,
        });
        await this.citizenRepository.create(stubCitizen);
        this.logger.warn(
          `⚠️ [SYNC -> LEGACY] Auto-created missing dbo.CIUDADANO stub for ${cedula} before syncing connection ${claveCatastral}`,
        );
      }
    }

    const existing =
      await this.connectionRepository.findByCadastralKey(claveCatastral);

    if (existing) {
      const partialPatch = this.extractPartialUpdate(request);
      if (Object.keys(partialPatch).length === 0) {
        const currentResponse = LegacyConnectionMapper.toResponse(existing);
        this.logger.log(
          `⏭️ [SYNC -> LEGACY] No changes to update dbo.AP_ACOMETIDAS clave_catastral=${claveCatastral} current=${JSON.stringify(currentResponse)}`,
        );
        return currentResponse;
      }
      const validatedPatch = LegacyConnection.validateUpdatePatch(partialPatch);
      this.logger.log(
        `🔄 [SYNC -> LEGACY] Updating dbo.AP_ACOMETIDAS clave_catastral=${claveCatastral} patch=${JSON.stringify(validatedPatch)}`,
      );
      const updated = await this.connectionRepository.update(
        claveCatastral,
        validatedPatch,
      );
      if (updated) {
        const response = LegacyConnectionMapper.toResponse(updated);
        this.logger.log(
          `🔄 [SYNC -> LEGACY] Updated dbo.AP_ACOMETIDAS clave_catastral=${claveCatastral} result=${JSON.stringify(response)}`,
        );
        return response;
      }
    }

    const connection = LegacyConnection.createNew({
      ...request,
      claveCatastral,
    });
    this.logger.log(
      `➕ [SYNC -> LEGACY] Creating dbo.AP_ACOMETIDAS clave_catastral=${claveCatastral} data=${JSON.stringify(LegacyConnectionMapper.toResponse(connection))}`,
    );
    const created = await this.connectionRepository.create(connection);
    const response = LegacyConnectionMapper.toResponse(created);
    this.logger.log(
      `✅ [SYNC -> LEGACY] Created dbo.AP_ACOMETIDAS clave_catastral=${claveCatastral} result=${JSON.stringify(response)}`,
    );
    return response;
  }

  private extractPartialUpdate(
    request: SyncLegacyConnectionRequest,
  ): UpdateLegacyConnectionPatch {
    const patch: Record<string, unknown> = {};
    const copyIfDefined = <K extends keyof UpdateLegacyConnectionPatch>(
      key: K,
      value: UpdateLegacyConnectionPatch[K] | undefined,
    ) => {
      if (value !== undefined) {
        patch[key] = value;
      }
    };

    if (request.cedulaCiudadano?.trim()) {
      copyIfDefined('cedulaCiudadano', request.cedulaCiudadano);
    }
    copyIfDefined('numeroDeMedidor', request.numeroDeMedidor);
    copyIfDefined('direccion', request.direccion);
    copyIfDefined('tarifa', request.tarifa);
    copyIfDefined('comentario', request.comentario);
    copyIfDefined('secuencia', request.secuencia);
    copyIfDefined('numeroDeContrato', request.numeroDeContrato);
    copyIfDefined('alcantarillado', request.alcantarillado);
    copyIfDefined('estado', request.estado);
    copyIfDefined('codCatastralPredio', request.codCatastralPredio);
    copyIfDefined('terceraEdad', request.terceraEdad);
    copyIfDefined('fechaCreacion', request.fechaCreacion);
    copyIfDefined('cedulaArrendatario', request.cedulaArrendatario);
    copyIfDefined('codBarras', request.codBarras);
    copyIfDefined('latitud', request.latitud);
    copyIfDefined('longitud', request.longitud);
    copyIfDefined('numPersonas', request.numPersonas);
    copyIfDefined('zona', request.zona);
    copyIfDefined('usuarioCreacion', request.usuarioCreacion);
    copyIfDefined('discapacidad', request.discapacidad);
    copyIfDefined('estado2', request.estado2);
    copyIfDefined('comentario3', request.comentario3);
    copyIfDefined('fallecido', request.fallecido);
    copyIfDefined('fechaFallecido', request.fechaFallecido);
    copyIfDefined('porcTerceraEdad', request.porcTerceraEdad);
    copyIfDefined('porcDiscapacidad', request.porcDiscapacidad);
    copyIfDefined('tipoIdentificacion', request.tipoIdentificacion);
    copyIfDefined('observacionOficina', request.observacionOficina);
    copyIfDefined('celular', request.celular);
    copyIfDefined('operadora', request.operadora);
    copyIfDefined('detalleAcometida', request.detalleAcometida);
    copyIfDefined('usuarioActualizacion', request.usuarioActualizacion);
    copyIfDefined('codigoPredioActual', request.codigoPredioActual);

    return patch;
  }
}
