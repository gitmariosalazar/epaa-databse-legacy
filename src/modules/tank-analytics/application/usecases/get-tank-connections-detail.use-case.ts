import { Inject, Injectable } from '@nestjs/common';
import {
  ITankConnectionDetailRepository,
  TANK_CONNECTION_DETAIL_REPOSITORY,
} from '../../domain/contracts/tank-connection-detail.repository.interface';
import { TankAnalyticsFilter } from '../../domain/value-objects/tank-analytics-filter.vo';
import { TankAnalyticsFilterRequest } from '../dtos/request/tank-analytics-filter.request';
import { TankConnectionDetailResponse } from '../dtos/response/tank-connection-detail.response';
import { TankConnectionDetailMapper } from '../mappers/tank-connection-detail.mapper';

@Injectable()
export class GetTankConnectionsDetailUseCase {
  constructor(
    @Inject(TANK_CONNECTION_DETAIL_REPOSITORY)
    private readonly connectionDetailRepository: ITankConnectionDetailRepository,
  ) {}

  public async execute(
    request: TankAnalyticsFilterRequest,
  ): Promise<TankConnectionDetailResponse[]> {
    const filter = TankAnalyticsFilter.create({
      year: request.year ?? request.anio ?? '',
      tankCode: request.tankCode ?? request.codigoTanque ?? '',
      excludeDecember: false,
    });

    const models =
      await this.connectionDetailRepository.findConnectionsDetail(filter);

    return TankConnectionDetailMapper.toResponseList(models);
  }
}
