import { Inject, Injectable } from '@nestjs/common';
import {
  CONDONED_DEBT_BREAKDOWN_REPOSITORY,
  type ICondonedDebtBreakdownRepository,
} from '../../domain/contracts/condoned-debt-breakdown.repository.interface';
import { CondonedDebtFilter } from '../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtFilterRequest } from '../dtos/request/condoned-debt-filter.request';
import { CondonedDebtYearlyBreakdownResponse } from '../dtos/response/condoned-debt.response';
import { CondonedDebtMapper } from '../mappers/condoned-debt.mapper';

@Injectable()
export class GetCondonedDebtYearlyBreakdownUseCase {
  constructor(
    @Inject(CONDONED_DEBT_BREAKDOWN_REPOSITORY)
    private readonly breakdownRepository: ICondonedDebtBreakdownRepository,
  ) {}

  public async execute(
    request: CondonedDebtFilterRequest = {},
  ): Promise<CondonedDebtYearlyBreakdownResponse[]> {
    const filter = CondonedDebtFilter.create(request);
    const models = await this.breakdownRepository.findYearlyBreakdown(filter);

    return CondonedDebtMapper.toYearlyBreakdownResponseList(models);
  }
}
