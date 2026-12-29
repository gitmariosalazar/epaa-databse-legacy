import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeData } from '../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataFilter } from '../../../domain/value-objects/pagination-filter.vo';
import type { LegacyIncomeDataByClientRequest } from '../../dtos/request/legacy-income-data.request';
import type { PaginatedLegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

@Injectable()
export class FindLegacyIncomeDataByClientUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    request: LegacyIncomeDataByClientRequest,
  ): Promise<PaginatedLegacyIncomeDataResponse> {
    const codCliente = LegacyIncomeData.normalizeCodCliente(
      request.codClienteIngreso,
    );
    const filter = LegacyIncomeDataFilter.create({
      ...request,
      codClienteIngreso: codCliente,
    });
    const result = await this.repository.findByClientId(codCliente, filter);
    return LegacyIncomeDataMapper.toPaginatedResponse(result);
  }
}
