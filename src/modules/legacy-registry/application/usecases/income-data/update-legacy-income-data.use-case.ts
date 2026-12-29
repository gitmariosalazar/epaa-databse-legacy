import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeData } from '../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { UpdateLegacyIncomeDataRequest } from '../../dtos/request/legacy-income-data.request';
import type { LegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

@Injectable()
export class UpdateLegacyIncomeDataUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    request: UpdateLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    const codIngreso = LegacyIncomeData.normalizeCodIngreso(
      request?.codIngreso,
    );
    const validatedPatch = LegacyIncomeData.validateUpdatePatch(request?.data);

    const exists = await this.repository.existsById(codIngreso);
    if (!exists) {
      throw new LegacyIncomeDataNotFoundException(codIngreso);
    }

    const updated = await this.repository.update(codIngreso, validatedPatch);
    if (!updated) {
      throw new LegacyIncomeDataNotFoundException(codIngreso);
    }

    return LegacyIncomeDataMapper.toResponse(updated);
  }
}
