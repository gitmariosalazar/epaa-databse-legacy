import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeDataFilter } from '../../../domain/value-objects/pagination-filter.vo';
import type { FindLegacyIncomeDataRequest } from '../../dtos/request/legacy-income-data.request';
import type { PaginatedLegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

@Injectable()
export class FindAllLegacyIncomeDataUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    request: FindLegacyIncomeDataRequest = {},
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    const filter = LegacyIncomeDataFilter.create(request);
    const result = await this.repository.findAll(filter);
    return LegacyIncomeDataMapper.toPaginatedResponse(result);
  }
}
