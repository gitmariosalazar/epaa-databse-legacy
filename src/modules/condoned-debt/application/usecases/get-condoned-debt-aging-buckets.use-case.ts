import { Inject, Injectable } from '@nestjs/common';
import {
  CONDONED_DEBT_BREAKDOWN_REPOSITORY,
  type ICondonedDebtBreakdownRepository,
} from '../../domain/contracts/condoned-debt-breakdown.repository.interface';
import { CondonedDebtFilter } from '../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtFilterRequest } from '../dtos/request/condoned-debt-filter.request';
import { CondonedDebtAgingBucketResponse } from '../dtos/response/condoned-debt.response';
import { CondonedDebtMapper } from '../mappers/condoned-debt.mapper';

@Injectable()
export class GetCondonedDebtAgingBucketsUseCase {
  constructor(
    @Inject(CONDONED_DEBT_BREAKDOWN_REPOSITORY)
    private readonly breakdownRepository: ICondonedDebtBreakdownRepository,
  ) {}

  public async execute(
    request: CondonedDebtFilterRequest = {},
  ): Promise<CondonedDebtAgingBucketResponse[]> {
    const filter = CondonedDebtFilter.create(request);
    const models = await this.breakdownRepository.findAgingBuckets(filter);

    return CondonedDebtMapper.toAgingBucketResponseList(models);
  }
}
