import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import {
  LegacyIncomeData,
  UpdateLegacyIncomeDataPatch,
} from '../../../domain/entities/legacy-income-data.entity';
import type { CreateLegacyIncomeDataRequest } from '../../dtos/request/legacy-income-data.request';
import type { LegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

export interface SyncLegacyIncomeDataRequest
  extends CreateLegacyIncomeDataRequest {
  readonly citizenFallbackApellidos?: string | null;
  readonly citizenFallbackNombres?: string | null;
}

const SYNC_UPDATABLE_FIELDS: ReadonlyArray<keyof UpdateLegacyIncomeDataPatch> =
  [
    'codClienteIngreso',
    'codTituloDatos',
    'numeroTitulo',
    'valorTitulo',
    'fechaIngreso',
    'fechaVencimiento',
    'fechaVencInteres',
    'fechaPago',
    'nombreEsp',
    'comentario',
    'direccion',
    'userIngreso',
    'userCobro',
    'claveCatastral',
    'avaluoComercial',
    'avaluoCatastral',
    'baseImponible',
    'estadoIngreso',
    'tipoDeIngreso',
    'descuentos',
    'recargoOld',
    'intereses',
    'numTramite',
    'codAdoquinado',
    'cuotaDel',
    'nombre',
    'recargoReg',
    'notificacion',
    'citacion',
    'comentario1',
    'recaudador',
    'fechaEmision',
    'claveCatastralAux',
    'direccionAux',
    'comentario2',
    'indicadorReconexion',
    'idObraPredio',
    'formaDePago',
    'iva',
    'fechaPagoAux',
    'estadoImpresion',
    'fechaImpresion',
    'numeroImpresion',
    'secuenciaAcometida',
    'valorTerceros',
    'tipoCliente',
    'numeroFacturaSerie',
    'numeroSerie',
    'numeroFactura',
    'autorizacion',
    'generadoXml',
    'condonacion',
    'interesMejoras',
    'interesMejorasNc',
    'multasMejoras',
    'multasMejorasAct',
    'numeroXml',
    'condonado',
    'fechaFactura',
    'fechaFacturaMultas',
    'convenio',
    'fechaCompensacion',
    'codIngresoMejoras',
    'multaReconexcion',
    'tasaBasura',
    'tasaBasuraAnterior',
    'descuentoTb',
    'usuarioUltimaActualizacionTasa',
    'tasaBasuraAnteriorOficial',
    'saldoFavorClienteOficial',
    'saldoFavorEmpresa',
    'tasaBMarzo',
    'tasaBasuraDespuesConvenio',
  ];

/**
 * UpsertLegacyIncomeDataUseCase — Sincronización idempotente (SRP + DIP)
 *
 * Recibe eventos desde el outbox de `connection` (facturas de inspección, etc.)
 * y ejecuta INSERT o UPDATE parcial sobre `dbo.Datos_ingreso` en el motor activo
 * (SQL Server 2000 o SQL Server 2022 según `DATABASE_TYPE`), garantizando
 * idempotencia por `Cod_Ingreso` o `(CodCliente_Ingreso, NumeroFacturaSerie / Num_tramite)`
 * e integridad referencial previa en `dbo.CIUDADANO`.
 */
@Injectable()
export class UpsertLegacyIncomeDataUseCase {
  private readonly logger = new Logger(UpsertLegacyIncomeDataUseCase.name);

  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly incomeDataRepository: ILegacyIncomeDataRepository,
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
  ) {}

  public async execute(
    request: SyncLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    const codClienteIngreso = LegacyIncomeData.normalizeCodCliente(
      request.codClienteIngreso,
    );
    const codTituloDatos = LegacyIncomeData.normalizeCodTitulo(
      request.codTituloDatos,
    );

    // Garantizar integridad referencial si el comprobante llega antes que el evento de ciudadano
    const cedula = LegacyCitizen.normalizeCedula(codClienteIngreso);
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
        `⚠️ [SYNC -> LEGACY] Auto-created missing dbo.CIUDADANO stub for ${cedula} before syncing Datos_ingreso (${request.numeroFacturaSerie ?? request.numTramite ?? codTituloDatos})`,
      );
    }

    const existing = await this.findExistingRecord(
      request,
      codClienteIngreso,
      codTituloDatos,
    );

    if (existing) {
      const partialPatch = this.extractPartialUpdate(request);
      if (Object.keys(partialPatch).length === 0) {
        const currentResponse = LegacyIncomeDataMapper.toResponse(existing);
        this.logger.log(
          `⏭️ [SYNC -> LEGACY] No changes to update dbo.Datos_ingreso Cod_Ingreso=${existing.codIngreso} current=${JSON.stringify(currentResponse)}`,
        );
        return currentResponse;
      }

      const validatedPatch = LegacyIncomeData.validateUpdatePatch(partialPatch);
      this.logger.log(
        `🔄 [SYNC -> LEGACY] Updating dbo.Datos_ingreso Cod_Ingreso=${existing.codIngreso} invoice=${request.numeroFacturaSerie ?? 'N/A'} patch=${JSON.stringify(validatedPatch)}`,
      );

      const updated = await this.incomeDataRepository.update(
        existing.codIngreso,
        validatedPatch,
      );
      if (updated) {
        const response = LegacyIncomeDataMapper.toResponse(updated);
        this.logger.log(
          `🔄 [SYNC -> LEGACY] Updated dbo.Datos_ingreso Cod_Ingreso=${updated.codIngreso} result=${JSON.stringify(response)}`,
        );
        return response;
      }
    }

    const entity = LegacyIncomeData.createNew({
      ...request,
      codClienteIngreso,
      codTituloDatos,
    });
    this.logger.log(
      `➕ [SYNC -> LEGACY] Creating dbo.Datos_ingreso client=${codClienteIngreso} titulo=${codTituloDatos} invoice=${request.numeroFacturaSerie ?? 'N/A'} data=${JSON.stringify(LegacyIncomeDataMapper.toResponse(entity))}`,
    );

    const created = await this.incomeDataRepository.create(entity);
    const response = LegacyIncomeDataMapper.toResponse(created);
    this.logger.log(
      `✅ [SYNC -> LEGACY] Created dbo.Datos_ingreso Cod_Ingreso=${created.codIngreso} invoice=${created.numeroFacturaSerie ?? 'N/A'} result=${JSON.stringify(response)}`,
    );
    return response;
  }

  private async findExistingRecord(
    request: SyncLegacyIncomeDataRequest,
    codClienteIngreso: string,
    codTituloDatos: string,
  ): Promise<LegacyIncomeData | null> {
    if (
      request.codIngreso !== undefined &&
      request.codIngreso !== null &&
      Number(request.codIngreso) > 0
    ) {
      const byId = await this.incomeDataRepository.findById(
        LegacyIncomeData.normalizeCodIngreso(request.codIngreso),
      );
      if (byId) return byId;
    }

    return this.incomeDataRepository.findBySyncIdentity({
      codClienteIngreso,
      codTituloDatos,
      numeroFacturaSerie: request.numeroFacturaSerie ?? null,
      numTramite: request.numTramite ?? null,
    });
  }

  private extractPartialUpdate(
    request: SyncLegacyIncomeDataRequest,
  ): UpdateLegacyIncomeDataPatch {
    const source = request as unknown as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    for (const key of SYNC_UPDATABLE_FIELDS) {
      const value = source[key];
      if (value !== undefined) {
        patch[key] = value;
      }
    }

    return patch as UpdateLegacyIncomeDataPatch;
  }
}
