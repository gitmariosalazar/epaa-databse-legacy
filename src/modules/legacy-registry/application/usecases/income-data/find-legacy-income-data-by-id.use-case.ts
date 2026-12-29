import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeData } from '../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { LegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

@Injectable()
export class FindLegacyIncomeDataByIdUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    rawCodIngreso: number | string,
  ): Promise<LegacyIncomeDataResponse> {
    const codIngreso = LegacyIncomeData.normalizeCodIngreso(rawCodIngreso);
    const record = await this.repository.findById(codIngreso);
    if (!record) {
      throw new LegacyIncomeDataNotFoundException(codIngreso);
    }
    return LegacyIncomeDataMapper.toResponse(record);
  }
}
