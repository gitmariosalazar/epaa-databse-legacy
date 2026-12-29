import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyIncomeDataRepository,
  LEGACY_INCOME_DATA_REPOSITORY,
} from '../../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyIncomeData } from '../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataAlreadyExistsException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { CreateLegacyIncomeDataRequest } from '../../dtos/request/legacy-income-data.request';
import type { LegacyIncomeDataResponse } from '../../dtos/response/legacy-income-data.response';
import { LegacyIncomeDataMapper } from '../../mappers/legacy-income-data.mapper';

@Injectable()
export class CreateLegacyIncomeDataUseCase {
  constructor(
    @Inject(LEGACY_INCOME_DATA_REPOSITORY)
    private readonly repository: ILegacyIncomeDataRepository,
  ) {}

  public async execute(
    request: CreateLegacyIncomeDataRequest,
  ): Promise<LegacyIncomeDataResponse> {
    const entity = LegacyIncomeData.createNew(request);

    if (entity.codIngreso > 0) {
      const exists = await this.repository.existsById(entity.codIngreso);
      if (exists) {
        throw new LegacyIncomeDataAlreadyExistsException(entity.codIngreso);
      }
    }

    const created = await this.repository.create(entity);
    return LegacyIncomeDataMapper.toResponse(created);
  }
}
