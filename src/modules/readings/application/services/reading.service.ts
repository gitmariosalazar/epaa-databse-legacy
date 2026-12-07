import { Inject, Injectable } from '@nestjs/common';
import { InterfaceReadingUseCase } from '../usecases/reading.use-case.interface';
import { CreateReadingLegacyRequest } from '../../domain/schemas/dto/request/create.reading.request';
import {
  DashboardKpiResponse,
  ReadingResponse,
} from '../../domain/schemas/dto/response/readings.response';
import { InterfaceReadingsRepository } from '../../domain/contracts/readings.interface.repository';
import { ReadingModel } from '../../domain/schemas/model/sqlserver/reading.model';
import { ReadingMapper } from '../mappers/readings.mapper';
import {
  LegacyNovelty,
  validateFields,
} from '../../../../shared/validators/fields.validators';
import { MONTHS } from '../../../../shared/consts/months';
import { FindCurrentReadingParams } from '../../domain/schemas/dto/request/find-current-reading.paramss';
import { UpdateReadingRequest } from '../../domain/schemas/dto/request/update.reading.request';
import { ReadingNotFoundException } from '../../domain/exceptions/reading-not-found.exception';
import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import { DisabledConnectionRequest } from '../../domain/schemas/dto/request/disabled-connection';

@Injectable()
export class ReadingService implements InterfaceReadingUseCase {
  constructor(
    @Inject('ReadingsRepository')
    private readonly readingsRepository: InterfaceReadingsRepository,
  ) {}

  async createReading(
    request: CreateReadingLegacyRequest,
  ): Promise<ReadingResponse> {
    try {
      if (request.username && request.username.length > 15) {
        request.username = request.username.includes('-')
          ? 'MOVIL'
          : request.username.slice(0, 15);
      }
      if (request.readingId && String(request.readingId).length > 30) {
        request.readingId = String(request.readingId).slice(0, 30);
      }
      const requiredFields: string[] = [
        'previousReading',
        'currentReading',
        'cadastralKey',
        'novelty',
      ];

      const missingFieldsMessages: string[] = validateFields(
        request,
        requiredFields,
      );
      if (missingFieldsMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingFieldsMessages),
        );
      }

      const changeNovelty: LegacyNovelty = this.changeNovelty(
        request.meterStatus,
        Number(request.previousReading),
      );
      request.novelty = changeNovelty;

      const valueConsumoAgua = await this.calculateReadingValue(
        request.cadastralKey,
        Number(request.currentReading) - Number(request.previousReading),
      );

      request.readingValueCalculated = valueConsumoAgua;

      const sewerRateValue = this.CalculateSewerRate(valueConsumoAgua);
      request.sewerRate = sewerRateValue;

      const now: Date = new Date();
      const hour: string = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'America/Guayaquil',
      }).format(now);
      request.readingTime = hour;
      request.readingDate = now;
      request.readingTime = hour;
      const sectorVal = request.cadastralKey.split('-')[0]
        ? parseInt(request.cadastralKey.split('-')[0])
        : 1;
      const accountVal = request.cadastralKey.split('-')[1]
        ? parseInt(request.cadastralKey.split('-')[1])
        : 1;
      request.sector = sectorVal;
      request.account = accountVal;

      const existingReading = await this.readingsRepository.findCurrentReading({
        sector: sectorVal,
        account: accountVal,
        year: request.year,
        month: request.month,
        readingId: request.readingId!,
      });
      if (existingReading) {
        // En lugar de fallar o duplicar, retornamos exitosamente la lectura previa
        /*
        console.warn(
          `[Idempotency Check] Reading already exists for Sector ${sectorVal}, Account ${accountVal} in ${request.month}/${request.year}. Skipping duplicate insert.`,
        );
        */
        return existingReading;
      }

      const readingModel: ReadingModel =
        ReadingMapper.fromCreateReadingRequestToReadingModel(request);

      return this.readingsRepository.createReading(readingModel);
    } catch (error) {
      throw error;
    }
  }

  private CalculateSewerRate(readingValue: number): number {
    return readingValue * (40 / 100); // 40% of the reading value
  }

  async findCurrentReading(
    params: FindCurrentReadingParams,
  ): Promise<ReadingResponse | null> {
    try {
      const validateParameters: string[] = [
        'sector',
        'account',
        'year',
        'month',
        'readingId',
      ];

      const missingParametersMessages: string[] = validateFields(
        params,
        validateParameters,
      );
      if (missingParametersMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingParametersMessages),
        );
      }

      const result = await this.readingsRepository.findCurrentReading(params);
      if (!result) {
        return null;
      }
      return result;
    } catch (error) {
      throw error;
    }
  }

  async updateCurrentReading(
    params: FindCurrentReadingParams,
    request: UpdateReadingRequest,
  ): Promise<ReadingResponse> {
    try {
      const requiredFieldsToUpdate: string[] = [
        'currentReading',
        'novelty',
        'cadastralKey',
      ];

      const missingFieldsMessages: string[] = validateFields(
        request,
        requiredFieldsToUpdate,
      );
      if (missingFieldsMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingFieldsMessages),
        );
      }

      const requiredParamsToFind: string[] = [
        'sector',
        'account',
        'year',
        'month',
        'readingId',
      ];

      const missingParamsMessages: string[] = validateFields(
        params,
        requiredParamsToFind,
      );
      if (missingParamsMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingParamsMessages),
        );
      }

      const existingReading =
        await this.readingsRepository.findCurrentReading(params);

      if (!existingReading) {
        console.log(
          'Received updateCurrentReading request in Service:',
          request,
        );
        console.log('Received params in Service:', params);
        throw new ReadingNotFoundException(
          'Reading to update not found [' + JSON.stringify(params) + ']',
        );
      }
      /*
      if (
        existingReading.readingDate !== null ||
        existingReading.readingTime !== null ||
        existingReading.currentReading !== null
      ) {
        console.log(
          'Checking: ',
          existingReading.readingDate,
          existingReading.readingTime,
          existingReading.currentReading,
        );
        throw new Error(
          'Reading has already been recorded and cannot be updated',
        );
      }
      */

      const changeNovelty: LegacyNovelty = this.changeNovelty(
        request.meterStatus,
        Number(request.previousReading),
      );
      request.novelty = changeNovelty;
      const valueConsumoAgua = await this.calculateReadingValue(
        request.cadastralKey,
        Number(request.currentReading) - Number(request.previousReading),
      );

      request.readingValueCalculated = valueConsumoAgua;
      const sewerRateValue = this.CalculateSewerRate(valueConsumoAgua);
      request.sewerRate = sewerRateValue;

      const updatedReadingModel: ReadingModel =
        ReadingMapper.fromUpdateReadingRequestToReadingModel(request);

      const updatedReading = await this.readingsRepository.updateCurrentReading(
        params,
        updatedReadingModel,
      );

      //console.log(updatedReading);

      if (!updatedReading) {
        throw new Error('Failed to update the reading');
      }

      return updatedReading;
    } catch (error) {
      throw error;
    }
  }

  async updateSpecialCurrentReading(
    params: FindCurrentReadingParams,
    request: UpdateReadingRequest,
  ): Promise<ReadingResponse> {
    try {
      //console.log('Received updateCurrentReading request in Service:', request);
      const requiredFieldsToUpdate: string[] = [
        'previousReading',
        'currentReading',
        'novelty',
        'cadastralKey',
      ];

      const missingFieldsMessages: string[] = validateFields(
        request,
        requiredFieldsToUpdate,
      );
      if (missingFieldsMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingFieldsMessages),
        );
      }

      const requiredParamsToFind: string[] = [
        'sector',
        'account',
        'year',
        'month',
        'readingId',
      ];

      const missingParamsMessages: string[] = validateFields(
        params,
        requiredParamsToFind,
      );
      if (missingParamsMessages.length > 0) {
        throw new ValidationDomainException(
          JSON.stringify(missingParamsMessages),
        );
      }

      const existingReading =
        await this.readingsRepository.findCurrentReading(params);

      if (!existingReading) {
        throw new ReadingNotFoundException(
          'Reading to update not found [' + JSON.stringify(params) + ']',
        );
      }
      /*
      if (
        existingReading.readingDate !== null ||
        existingReading.readingTime !== null ||
        existingReading.currentReading !== null
      ) {
        console.log(
          'Checking: ',
          existingReading.readingDate,
          existingReading.readingTime,
          existingReading.currentReading,
        );
        throw new Error(
          'Reading has already been recorded and cannot be updated',
        );
      }
      */

      const changeNovelty: LegacyNovelty = this.changeNovelty(
        request.meterStatus,
        Number(request.previousReading),
      );
      request.novelty = changeNovelty;
      const valueConsumoAgua = await this.calculateReadingValue(
        request.cadastralKey,
        Number(request.currentReading) - Number(request.previousReading),
      );

      request.readingValueCalculated = valueConsumoAgua;
      const sewerRateValue = this.CalculateSewerRate(valueConsumoAgua);
      request.sewerRate = sewerRateValue;

      const updatedReadingModel: ReadingModel =
        ReadingMapper.fromUpdateReadingRequestToReadingModel(request);

      const updatedReading =
        await this.readingsRepository.updateSpecialCurrentReading(
          params,
          updatedReadingModel,
        );

      //console.log(updatedReading);

      if (!updatedReading) {
        throw new Error('Failed to update the reading');
      }

      return updatedReading;
    } catch (error) {
      throw error;
    }
  }

  private changeNovelty(
    meterStatus: string | null | undefined,
    previousReading: number,
  ): LegacyNovelty {
    //console.log('Previous reading:', previousReading, meterStatus);
    if (!meterStatus) {
      return 'FALTA LECTURA';
    }

    // Limpia tildes, pasa a mayúsculas y quita espacios en blanco extremos
    const status = meterStatus
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();

    // 1. DAÑADO: Si el estado físico o el motivo indican daño, rotura, freno o inexistencia
    if (
      status.includes('MALO') ||
      status.includes('DESTRUIDO') ||
      status.includes('FRENADO') ||
      status.includes('DANADO') ||
      status.includes('ROTO') ||
      status.includes('DAÑADO') ||
      status.includes('ROBADO') ||
      status.includes('INEXISTENTE')
    ) {
      return 'DAÑADO';
    }

    // 2. SUSPENDIDO: Válvula cerrada o corte de servicio
    if (
      status.includes('SUSPENDIDO') ||
      status.includes('VALVULA CERRADA') ||
      status.includes('CORTE')
    ) {
      return 'SUSPENDIDO';
    }

    // 3. NUEVO: solo si es la primera lectura (lectura anterior en 0)
    if (previousReading === 0) {
      return 'NUEVO';
    }

    // 4. FALTA LECTURA: Sin acceso, predio deshabitado o no identificado
    if (
      status.includes('NO IDENTIFICADO') ||
      status.includes('DESHABITADO') ||
      status.includes('INVALIDA') ||
      status.includes('FALTA') ||
      status.includes('SIN LECTURA')
    ) {
      return 'FALTA LECTURA';
    }

    // 5. NORMAL: Medidor en buen estado (BUENO, REGULAR) o cualquier estado operativo
    return 'NORMAL';
  }

  async calculateReadingValue(
    cadastralKey: string,
    consumptionM3: number,
  ): Promise<number> {
    try {
      const readingValue = await this.readingsRepository.calculateReadingValue(
        cadastralKey,
        consumptionM3,
      );
      return readingValue;
    } catch (error) {
      throw error;
    }
  }

  async getDashboardKpisByPeriod(
    year: number,
    month: string,
  ): Promise<DashboardKpiResponse[]> {
    try {
      const kpis = await this.readingsRepository.getDashboardKpisByPeriod(
        year,
        month,
      );
      if (!kpis || kpis.length === 0) {
        return [];
      }
      return kpis;
    } catch (error) {
      throw error;
    }
  }

  async getDashboardKpisByYear(year: number): Promise<DashboardKpiResponse[]> {
    try {
      const kpis = await this.readingsRepository.getDashboardKpisByYear(year);
      if (!kpis || kpis.length === 0) {
        return [];
      }
      return kpis;
    } catch (error) {
      throw error;
    }
  }

  async getDashboardKpisByYearAndSector(
    year: number,
    sector: string,
  ): Promise<DashboardKpiResponse[]> {
    try {
      const kpis =
        await this.readingsRepository.getDashboardKpisByYearAndSector(
          year,
          sector,
        );
      if (!kpis || kpis.length === 0) {
        return [];
      }
      return kpis;
    } catch (error) {
      throw error;
    }
  }

  async findLatestMeterReading(
    cadastralKey: string,
  ): Promise<ReadingResponse | null> {
    try {
      const reading =
        await this.readingsRepository.findLatestMeterReading(cadastralKey);
      return reading;
    } catch (error) {
      throw error;
    }
  }
  async disableConnection(params: DisabledConnectionRequest): Promise<boolean> {
    try {
      const cadastralKey = `${params.sector}-${params.account}`;

      const reading: ReadingResponse | null =
        await this.readingsRepository.findLatestMeterReading(cadastralKey);

      // Si no existe ninguna lectura registrada para esta cuenta, retorna false
      if (!reading || !reading.incomeCode) {
        return false;
      }

      // Creamos el objeto actualizado con la última lectura encontrada
      const updateData: DisabledConnectionRequest = {
        ...params,
        incomeCode: reading.incomeCode,
        sector: reading.sector,
        account: reading.account,
        year: reading.year,
        month: String(reading.month).trim(),
        state: params.state || 'SUSPENDIDO',
      };

      return await this.readingsRepository.disableConnection(updateData);
    } catch (error) {
      throw error;
    }
  }
}
