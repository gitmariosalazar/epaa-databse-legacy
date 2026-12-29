import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenReadRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import { LegacyCitizenFilter } from '../../../domain/value-objects/pagination-filter.vo';
import type { FindLegacyCitizensRequest } from '../../dtos/request/legacy-citizen.request';
import type { PaginatedLegacyCitizensResponse } from '../../dtos/response/legacy-citizen.response';
import { LegacyCitizenMapper } from '../../mappers/legacy-citizen.mapper';

@Injectable()
export class FindAllLegacyCitizensUseCase {
  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenReadRepository,
  ) {}

  public async execute(
    request: FindLegacyCitizensRequest = {},
  ): Promise<PaginatedLegacyCitizensResponse> {
    const filter = LegacyCitizenFilter.create(request);
    const result = await this.citizenRepository.findAll(filter);
    return LegacyCitizenMapper.toPaginatedResponse(result);
  }
}
