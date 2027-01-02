import { Inject, Injectable } from '@nestjs/common';
import {
  CONDONED_DEBT_KPI_REPOSITORY,
  type ICondonedDebtKpiRepository,
} from '../../domain/contracts/condoned-debt-kpi.repository.interface';
import { CondonedDebtFilter } from '../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtFilterRequest } from '../dtos/request/condoned-debt-filter.request';
import { CondonedDebtKpiSummaryResponse } from '../dtos/response/condoned-debt.response';
import { CondonedDebtMapper } from '../mappers/condoned-debt.mapper';

@Injectable()
export class GetCondonedDebtKpiSummaryUseCase {
  constructor(
    @Inject(CONDONED_DEBT_KPI_REPOSITORY)
    private readonly kpiRepository: ICondonedDebtKpiRepository,
  ) {}

  public async execute(
    request: CondonedDebtFilterRequest = {},
  ): Promise<CondonedDebtKpiSummaryResponse> {
    const filter = CondonedDebtFilter.create(request);
    const model = await this.kpiRepository.findKpiSummary(filter);

    return CondonedDebtMapper.toKpiSummaryResponse(model);
  }
}
