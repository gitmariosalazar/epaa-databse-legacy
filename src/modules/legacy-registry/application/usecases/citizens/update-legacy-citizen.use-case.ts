import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { UpdateLegacyCitizenRequest } from '../../dtos/request/legacy-citizen.request';
import type { LegacyCitizenResponse } from '../../dtos/response/legacy-citizen.response';
import { LegacyCitizenMapper } from '../../mappers/legacy-citizen.mapper';

@Injectable()
export class UpdateLegacyCitizenUseCase {
  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
  ) {}

  public async execute(
    request: UpdateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    const cedula = LegacyCitizen.normalizeCedula(request?.cedula);
    const patch = LegacyCitizen.validateUpdatePatch(request?.data);

    const exists = await this.citizenRepository.existsById(cedula);
    if (!exists) {
      throw new LegacyCitizenNotFoundException(cedula);
    }

    const updated = await this.citizenRepository.update(cedula, patch);
    if (!updated) {
      throw new LegacyCitizenNotFoundException(cedula);
    }
    return LegacyCitizenMapper.toResponse(updated);
  }
}
