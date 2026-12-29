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
  CreateLegacyCitizenRequest,
  FindLegacyCitizensRequest,
  LegacyCitizenIdRequest,
  UpdateLegacyCitizenRequest,
} from '../../application/dtos/request/legacy-citizen.request';
import type {
  DeleteLegacyRecordResponse,
  LegacyCitizenResponse,
  PaginatedLegacyCitizensResponse,
} from '../../application/dtos/response/legacy-citizen.response';
import { CreateLegacyCitizenUseCase } from '../../application/usecases/citizens/create-legacy-citizen.use-case';
import { DeleteLegacyCitizenUseCase } from '../../application/usecases/citizens/delete-legacy-citizen.use-case';
import { FindAllLegacyCitizensUseCase } from '../../application/usecases/citizens/find-all-legacy-citizens.use-case';
import { FindLegacyCitizenByIdUseCase } from '../../application/usecases/citizens/find-legacy-citizen-by-id.use-case';
import { UpdateLegacyCitizenUseCase } from '../../application/usecases/citizens/update-legacy-citizen.use-case';
import { UpsertLegacyCitizenUseCase } from '../../application/usecases/citizens/upsert-legacy-citizen.use-case';
import type { UpdateLegacyCitizenInput } from '../../domain/entities/legacy-citizen.entity';

export const LEGACY_CITIZEN_PATTERNS = {
  FIND_ALL: 'epaa-legacy.citizens.find-all',
  FIND_BY_ID: 'epaa-legacy.citizens.find-by-id',
  CREATE: 'epaa-legacy.citizens.create',
  UPDATE: 'epaa-legacy.citizens.update',
  DELETE: 'epaa-legacy.citizens.delete',
  SYNC_UPSERT: 'epaa-legacy.citizens.sync-upsert',
} as const;

@Controller('legacy-citizens')
export class LegacyCitizenController {
  private readonly logger = new Logger(LegacyCitizenController.name);

  constructor(
    private readonly findAllUseCase: FindAllLegacyCitizensUseCase,
    private readonly findByIdUseCase: FindLegacyCitizenByIdUseCase,
    private readonly createUseCase: CreateLegacyCitizenUseCase,
    private readonly updateUseCase: UpdateLegacyCitizenUseCase,
    private readonly deleteUseCase: DeleteLegacyCitizenUseCase,
    private readonly upsertUseCase: UpsertLegacyCitizenUseCase,
  ) {}

  // ── Kafka Microservice Handlers ───────────────────────────────────────────

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.FIND_ALL)
  public findAllRpc(
    @Payload() payload?: FindLegacyCitizensRequest,
  ): Promise<PaginatedLegacyCitizensResponse> {
    return this.findAllUseCase.execute(payload ?? {});
  }

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.FIND_BY_ID)
  public findByIdRpc(
    @Payload() payload: LegacyCitizenIdRequest | string,
  ): Promise<LegacyCitizenResponse> {
    const cedula =
      typeof payload === 'string' ? payload : (payload?.cedula ?? '');
    return this.findByIdUseCase.execute(cedula);
  }

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.CREATE)
  public createRpc(
    @Payload() payload: CreateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    return this.executeWithAuditLog('KAFKA', 'CREATE', payload, () =>
      this.createUseCase.execute(payload),
    );
  }

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.UPDATE)
  public updateRpc(
    @Payload() payload: UpdateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    return this.executeWithAuditLog('KAFKA', 'UPDATE', payload, () =>
      this.updateUseCase.execute(payload),
    );
  }

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.DELETE)
  public deleteRpc(
    @Payload() payload: LegacyCitizenIdRequest | string,
  ): Promise<DeleteLegacyRecordResponse> {
    const cedula =
      typeof payload === 'string' ? payload : (payload?.cedula ?? '');
    return this.deleteUseCase.execute(cedula);
  }

  @MessagePattern(LEGACY_CITIZEN_PATTERNS.SYNC_UPSERT)
  public syncUpsertRpc(
    @Payload() payload: CreateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    return this.executeWithAuditLog('KAFKA', 'SYNC_UPSERT', payload, () =>
      this.upsertUseCase.execute(payload),
    );
  }

  // ── Direct HTTP Handlers (internal / local testing) ───────────────────────

  @Get()
  public findAllHttp(
    @Query() query: FindLegacyCitizensRequest,
  ): Promise<PaginatedLegacyCitizensResponse> {
    return this.findAllUseCase.execute(query ?? {});
  }

  @Get(':cedula')
  public findByIdHttp(
    @Param('cedula') cedula: string,
  ): Promise<LegacyCitizenResponse> {
    return this.findByIdUseCase.execute(cedula);
  }

  @Post()
  public createHttp(
    @Body() body: CreateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    return this.executeWithAuditLog('HTTP', 'CREATE', body, () =>
      this.createUseCase.execute(body),
    );
  }

  @Put(':cedula')
  public updateHttp(
    @Param('cedula') cedula: string,
    @Body() data: UpdateLegacyCitizenInput,
  ): Promise<LegacyCitizenResponse> {
    return this.executeWithAuditLog('HTTP', 'UPDATE', { cedula, data }, () =>
      this.updateUseCase.execute({ cedula, data }),
    );
  }

  @Delete(':cedula')
  public deleteHttp(
    @Param('cedula') cedula: string,
  ): Promise<DeleteLegacyRecordResponse> {
    return this.deleteUseCase.execute(cedula);
  }

  private async executeWithAuditLog<T>(
    channel: 'KAFKA' | 'HTTP',
    operation: 'CREATE' | 'UPDATE' | 'SYNC_UPSERT',
    requestPayload: unknown,
    action: () => Promise<T>,
  ): Promise<T> {
    const startedAt = Date.now();
    this.logger.log(
      `📥 [LEGACY-CITIZEN:REQ][${channel}][${operation}] received=${this.safeJson(requestPayload)}`,
    );
    try {
      const response = await action();
      this.logger.log(
        `📤 [LEGACY-CITIZEN:RES][${channel}][${operation}] durationMs=${Date.now() - startedAt} response=${this.safeJson(response)}`,
      );
      return response;
    } catch (error: unknown) {
      this.logger.error(
        `❌ [LEGACY-CITIZEN:ERR][${channel}][${operation}] durationMs=${Date.now() - startedAt} error=${error instanceof Error ? error.message : this.safeJson(error)} received=${this.safeJson(requestPayload)}`,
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
