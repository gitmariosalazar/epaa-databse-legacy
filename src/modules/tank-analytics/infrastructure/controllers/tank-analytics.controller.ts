import { Controller, Get, Query } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TankAnalyticsFilterRequest } from '../../application/dtos/request/tank-analytics-filter.request';
import { TankConnectionDetailResponse } from '../../application/dtos/response/tank-connection-detail.response';
import { TankMonthlySummaryResponse } from '../../application/dtos/response/tank-monthly-summary.response';
import { GetTankConnectionsDetailUseCase } from '../../application/usecases/get-tank-connections-detail.use-case';
import { GetTankMonthlySummaryUseCase } from '../../application/usecases/get-tank-monthly-summary.use-case';

@Controller('tank-analytics')
export class TankAnalyticsController {
  constructor(
    private readonly getTankMonthlySummaryUseCase: GetTankMonthlySummaryUseCase,
    private readonly getTankConnectionsDetailUseCase: GetTankConnectionsDetailUseCase,
  ) {}

  @Get('monthly-summary')
  @MessagePattern('epaa-legacy.tank-analytics.monthly-summary')
  public async getMonthlySummary(
    @Payload() payload?: TankAnalyticsFilterRequest,
    @Query() query?: TankAnalyticsFilterRequest,
  ): Promise<TankMonthlySummaryResponse[]> {
    const request = this.resolveRequest(payload, query);
    return this.getTankMonthlySummaryUseCase.execute(request);
  }

  @Get('connections-detail')
  @MessagePattern('epaa-legacy.tank-analytics.connections-detail')
  public async getConnectionsDetail(
    @Payload() payload?: TankAnalyticsFilterRequest,
    @Query() query?: TankAnalyticsFilterRequest,
  ): Promise<TankConnectionDetailResponse[]> {
    const request = this.resolveRequest(payload, query);
    return this.getTankConnectionsDetailUseCase.execute(request);
  }

  private resolveRequest(
    payload?: TankAnalyticsFilterRequest,
    query?: TankAnalyticsFilterRequest,
  ): TankAnalyticsFilterRequest {
    if (this.hasFilterFields(payload)) {
      return payload;
    }
    if (this.hasFilterFields(query)) {
      return query;
    }
    return {};
  }

  private hasFilterFields(
    value?: TankAnalyticsFilterRequest,
  ): value is TankAnalyticsFilterRequest {
    if (!value || typeof value !== 'object') {
      return false;
    }

    return (
      value.year !== undefined ||
      value.anio !== undefined ||
      value.tankCode !== undefined ||
      value.codigoTanque !== undefined ||
      value.excludeDecember !== undefined
    );
  }
}
