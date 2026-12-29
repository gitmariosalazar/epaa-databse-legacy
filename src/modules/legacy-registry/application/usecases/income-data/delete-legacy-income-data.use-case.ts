import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeData } from '../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { DeleteLegacyRecordResponse } from '../../dtos/response/legacy-citizen.response';

@Injectable()
export class DeleteLegacyIncomeDataUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    rawCodIngreso: number | string,
  ): Promise<DeleteLegacyRecordResponse> {
    const codIngreso = LegacyIncomeData.normalizeCodIngreso(rawCodIngreso);
    const exists = await this.repository.existsById(codIngreso);
    if (!exists) {
      throw new LegacyIncomeDataNotFoundException(codIngreso);
    }

    await this.repository.delete(codIngreso);
    return {
      deleted: true,
      identifier: String(codIngreso),
    };
  }
}
