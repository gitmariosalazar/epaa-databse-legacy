import {
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type {
  CreateLegacyIncomeDataRequest,
  FindLegacyIncomeDataRequest,
  LegacyIncomeDataByClientRequest,
  LegacyIncomeDataIdRequest,
  UpdateLegacyIncomeDataRequest,
} from '../../application/dtos/request/legacy-income-data.request';
import type { DeleteLegacyRecordResponse } from '../../application/dtos/response/legacy-citizen.response';
import type {
  LegacyIncomeDataResponse,
  PaginatedLegacyIncomeDataResponse,
} from '../../application/dtos/response/legacy-income-data.response';
import { CreateLegacyIncomeDataUseCase } from '../../application/usecases/income-data/create-legacy-income-data.use-case';
import { DeleteLegacyIncomeDataUseCase } from '../../application/usecases/income-data/delete-legacy-income-data.use-case';
import { FindAllLegacyIncomeDataUseCase } from '../../application/usecases/income-data/find-all-legacy-income-data.use-case';
import { FindLegacyIncomeDataByClientUseCase } from '../../application/usecases/income-data/find-legacy-income-data-by-client.use-case';
import { FindLegacyIncomeDataByIdUseCase } from '../../application/usecases/income-data/find-legacy-income-data-by-id.use-case';
import { UpdateLegacyIncomeDataUseCase } from '../../application/usecases/income-data/update-legacy-income-data.use-case';
import {
  SyncLegacyIncomeDataRequest,
  UpsertLegacyIncomeDataUseCase,
} from '../../application/usecases/income-data/upsert-legacy-income-data.use-case';
import type { UpdateLegacyIncomeDataPatch } from '../../domain/entities/legacy-income-data.entity';

export const LEGACY_INCOME_DATA_PATTERNS = {
  FIND_ALL: 'epaa-legacy.income-data.find-all',
  FIND_BY_ID: 'epaa-legacy.income-data.find-by-id',
  FIND_BY_CLIENT: 'epaa-legacy.income-data.find-by-client',
  CREATE: 'epaa-legacy.income-data.create',
  UPDATE: 'epaa-legacy.income-data.update',
  DELETE: 'epaa-legacy.income-data.delete',
  SYNC_UPSERT: 'epaa-legacy.income-data.sync-upsert',
} as const;

@Controller('legacy-income-data')
export class LegacyIncomeDataController {
  private readonly logger = new Logger(LegacyIncomeDataController.name);

  constructor(
    private readonly findAllUseCase: FindAllLegacyIncomeDataUseCase,
    private readonly findByIdUseCase: FindLegacyIncomeDataByIdUseCase,
    private readonly findByClientUseCase: FindLegacyIncomeDataByClientUseCase,
    private readonly createUseCase: CreateLegacyIncomeDataUseCase,
    private readonly updateUseCase: UpdateLegacyIncomeDataUseCase,
    private readonly deleteUseCase: DeleteLegacyIncomeDataUseCase,
    private readonly upsertUseCase: UpsertLegacyIncomeDataUseCase,
  ) {}

  // ── Kafka Microservice Handlers ───────────────────────────────────────────

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.FIND_ALL)
  public findAllRpc(
    @Payload() payload?: FindLegacyIncomeDataRequest,
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    return this.findAllUseCase.execute(payload ?? {});
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.FIND_BY_ID)
  public findByIdRpc(
    @Payload() payload: LegacyIncomeDataIdRequest | number | string,
  ): Promise<LegacyIncomeDataResponse> {
    const codIngreso =
      typeof payload === 'object' && payload !== null
        ? payload.codIngreso
        : payload;
    return this.findByIdUseCase.execute(codIngreso);
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.FIND_BY_CLIENT)
  public findByClientRpc(
    @Payload() payload: LegacyIncomeDataByClientRequest | string,
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    const request: LegacyIncomeDataByClientRequest =
      typeof payload === 'string'
        ? { codClienteIngreso: payload }
        : payload;
    return this.findByClientUseCase.execute(request);
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.CREATE)
  public createRpc(
    @Payload() payload: CreateLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    return this.executeWithAuditLog('KAFKA', 'CREATE', payload, () =>
      this.createUseCase.execute(payload),
    );
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.UPDATE)
  public updateRpc(
    @Payload() payload: UpdateLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    return this.executeWithAuditLog('KAFKA', 'UPDATE', payload, () =>
      this.updateUseCase.execute(payload),
    );
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.DELETE)
  public deleteRpc(
    @Payload() payload: LegacyIncomeDataIdRequest | number | string,
  ): Promise<DeleteLegacyRecordResponse> {
    const codIngreso =
      typeof payload === 'object' && payload !== null
        ? payload.codIngreso
        : payload;
    return this.deleteUseCase.execute(codIngreso);
  }

  @MessagePattern(LEGACY_INCOME_DATA_PATTERNS.SYNC_UPSERT)
  public syncUpsertRpc(
    @Payload() payload: SyncLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    return this.executeWithAuditLog('KAFKA', 'SYNC_UPSERT', payload, () =>
      this.upsertUseCase.execute(payload),
    );
  }

  // ── Direct HTTP Handlers (internal / local testing) ───────────────────────

  @Get()
  public findAllHttp(
    @Query() query: FindLegacyIncomeDataRequest,
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    return this.findAllUseCase.execute(query ?? {});
  }

  @Get('by-client/:codClienteIngreso')
  public findByClientHttp(
    @Param('codClienteIngreso') codClienteIngreso: string,
    @Query() query: FindLegacyIncomeDataRequest,
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    return this.findByClientUseCase.execute({
      ...(query ?? {}),
      codClienteIngreso,
    });
  }

  @Get(':codIngreso')
  public findByIdHttp(
    @Param('codIngreso') codIngreso: string,
  ): Promise<LegacyIncomeDataResponse> {
    return this.findByIdUseCase.execute(codIngreso);
  }

  @Post()
  public createHttp(
    @Body() body: CreateLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    return this.executeWithAuditLog('HTTP', 'CREATE', body, () =>
      this.createUseCase.execute(body),
    );
  }

  @Put(':codIngreso')
  public updateHttp(
    @Param('codIngreso') codIngreso: string,
    @Body() data: UpdateLegacyIncomeDataPatch,
  ): Promise<LegacyIncomeDataResponse> {
    return this.executeWithAuditLog('HTTP', 'UPDATE', { codIngreso, data }, () =>
      this.updateUseCase.execute({ codIngreso, data }),
    );
  }

  @Delete(':codIngreso')
  public deleteHttp(
    @Param('codIngreso') codIngreso: string,
  ): Promise<DeleteLegacyRecordResponse> {
    return this.deleteUseCase.execute(codIngreso);
  }

  private async executeWithAuditLog<T>(
    channel: 'KAFKA' | 'HTTP',
    operation: 'CREATE' | 'UPDATE' | 'SYNC_UPSERT',
    requestPayload: unknown,
    action: () => Promise<T>,
  ): Promise<T> {
    const startedAt = Date.now();
    this.logger.log(
      `📥 [LEGACY-INCOME-DATA:REQ][${channel}][${operation}] received=${this.safeJson(requestPayload)}`,
    );
    try {
      const response = await action();
      this.logger.log(
        `📤 [LEGACY-INCOME-DATA:RES][${channel}][${operation}] durationMs=${Date.now() - startedAt} response=${this.safeJson(response)}`,
      );
      return response;
    } catch (error: unknown) {
      this.logger.error(
        `❌ [LEGACY-INCOME-DATA:ERR][${channel}][${operation}] durationMs=${Date.now() - startedAt} error=${error instanceof Error ? error.message : this.safeJson(error)} received=${this.safeJson(requestPayload)}`,
      );
      throw error;
    }
  }

  private safeJson(value: unknown): string {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
}
