import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type {
  CreateLegacyConnectionRequest,
  FindLegacyConnectionsRequest,
  LegacyConnectionKeyRequest,
  LegacyConnectionsByCitizenRequest,
  UpdateLegacyConnectionRequest,
} from '../../application/dtos/request/legacy-connection.request';
import type { DeleteLegacyRecordResponse } from '../../application/dtos/response/legacy-citizen.response';
import type {
  LegacyConnectionResponse,
  PaginatedLegacyConnectionsResponse,
} from '../../application/dtos/response/legacy-connection.response';
import { CreateLegacyConnectionUseCase } from '../../application/usecases/connections/create-legacy-connection.use-case';
import { DeleteLegacyConnectionUseCase } from '../../application/usecases/connections/delete-legacy-connection.use-case';
import { FindAllLegacyConnectionsUseCase } from '../../application/usecases/connections/find-all-legacy-connections.use-case';
import { FindLegacyConnectionByKeyUseCase } from '../../application/usecases/connections/find-legacy-connection-by-key.use-case';
import { FindLegacyConnectionsByCitizenUseCase } from '../../application/usecases/connections/find-legacy-connections-by-citizen.use-case';
import { UpdateLegacyConnectionUseCase } from '../../application/usecases/connections/update-legacy-connection.use-case';
import type { UpdateLegacyConnectionPatch } from '../../domain/entities/legacy-connection.entity';

export const LEGACY_CONNECTION_PATTERNS = {
  FIND_ALL: 'epaa-legacy.connections.find-all',
  FIND_BY_KEY: 'epaa-legacy.connections.find-by-cadastral-key',
  FIND_BY_CITIZEN: 'epaa-legacy.connections.find-by-citizen',
  CREATE: 'epaa-legacy.connections.create',
  UPDATE: 'epaa-legacy.connections.update',
  DELETE: 'epaa-legacy.connections.delete',
} as const;

@Controller('legacy-connections')
export class LegacyConnectionController {
  constructor(
    private readonly findAllUseCase: FindAllLegacyConnectionsUseCase,
    private readonly findByKeyUseCase: FindLegacyConnectionByKeyUseCase,
    private readonly findByCitizenUseCase: FindLegacyConnectionsByCitizenUseCase,
    private readonly createUseCase: CreateLegacyConnectionUseCase,
    private readonly updateUseCase: UpdateLegacyConnectionUseCase,
    private readonly deleteUseCase: DeleteLegacyConnectionUseCase,
  ) {}

  // ── Kafka Microservice Handlers ───────────────────────────────────────────

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.FIND_ALL)
  public findAllRpc(
    @Payload() payload?: FindLegacyConnectionsRequest,
  ): Promise<PaginatedLegacyConnectionsResponse> {
    return this.findAllUseCase.execute(payload ?? {});
  }

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.FIND_BY_KEY)
  public findByKeyRpc(
    @Payload() payload: LegacyConnectionKeyRequest | string,
  ): Promise<LegacyConnectionResponse> {
    const claveCatastral =
      typeof payload === 'string' ? payload : (payload?.claveCatastral ?? '');
    return this.findByKeyUseCase.execute(claveCatastral);
  }

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.FIND_BY_CITIZEN)
  public findByCitizenRpc(
    @Payload() payload: LegacyConnectionsByCitizenRequest | string,
  ): Promise<LegacyConnectionResponse[]> {
    const cedula =
      typeof payload === 'string' ? payload : (payload?.cedula ?? '');
    return this.findByCitizenUseCase.execute(cedula);
  }

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.CREATE)
  public createRpc(
    @Payload() payload: CreateLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    return this.createUseCase.execute(payload);
  }

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.UPDATE)
  public updateRpc(
    @Payload() payload: UpdateLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    return this.updateUseCase.execute(payload);
  }

  @MessagePattern(LEGACY_CONNECTION_PATTERNS.DELETE)
  public deleteRpc(
    @Payload() payload: LegacyConnectionKeyRequest | string,
  ): Promise<DeleteLegacyRecordResponse> {
    const claveCatastral =
      typeof payload === 'string' ? payload : (payload?.claveCatastral ?? '');
    return this.deleteUseCase.execute(claveCatastral);
  }

  // ── Direct HTTP Handlers (internal / local testing) ───────────────────────

  @Get()
  public findAllHttp(
    @Query() query: FindLegacyConnectionsRequest,
  ): Promise<PaginatedLegacyConnectionsResponse> {
    return this.findAllUseCase.execute(query ?? {});
  }

  @Get('by-citizen/:cedula')
  public findByCitizenHttp(
    @Param('cedula') cedula: string,
  ): Promise<LegacyConnectionResponse[]> {
    return this.findByCitizenUseCase.execute(cedula);
  }

  @Get(':claveCatastral')
  public findByKeyHttp(
    @Param('claveCatastral') claveCatastral: string,
  ): Promise<LegacyConnectionResponse> {
    return this.findByKeyUseCase.execute(claveCatastral);
  }

  @Post()
  public createHttp(
    @Body() body: CreateLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    return this.createUseCase.execute(body);
  }

  @Put(':claveCatastral')
  public updateHttp(
    @Param('claveCatastral') claveCatastral: string,
    @Body() data: UpdateLegacyConnectionPatch,
  ): Promise<LegacyConnectionResponse> {
    return this.updateUseCase.execute({ claveCatastral, data });
  }

  @Delete(':claveCatastral')
  public deleteHttp(
    @Param('claveCatastral') claveCatastral: string,
  ): Promise<DeleteLegacyRecordResponse> {
    return this.deleteUseCase.execute(claveCatastral);
  }
}
