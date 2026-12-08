import { Inject, Injectable } from '@nestjs/common';
import {
  ITankMonthlySummaryRepository,
  TANK_MONTHLY_SUMMARY_REPOSITORY,
} from '../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankAnalyticsFilter } from '../../domain/value-objects/tank-analytics-filter.vo';
import { TankAnalyticsFilterRequest } from '../dtos/request/tank-analytics-filter.request';
import { TankMonthlySummaryResponse } from '../dtos/response/tank-monthly-summary.response';
import { TankMonthlySummaryMapper } from '../mappers/tank-monthly-summary.mapper';

@Injectable()
export class GetTankMonthlySummaryUseCase {
  constructor(
    @Inject(TANK_MONTHLY_SUMMARY_REPOSITORY)
    private readonly monthlySummaryRepository: ITankMonthlySummaryRepository,
  ) {}

  public async execute(
    request: TankAnalyticsFilterRequest,
  ): Promise<TankMonthlySummaryResponse[]> {
    const filter = TankAnalyticsFilter.create({
      year: request.year ?? request.anio ?? '',
      tankCode: request.tankCode ?? request.codigoTanque ?? '',
      excludeDecember: request.excludeDecember,
    });

    const models =
      await this.monthlySummaryRepository.findMonthlySummary(filter);

    return TankMonthlySummaryMapper.toResponseList(models);
  }
}
