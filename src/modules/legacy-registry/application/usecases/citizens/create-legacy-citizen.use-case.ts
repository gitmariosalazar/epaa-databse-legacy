import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenAlreadyExistsException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { CreateLegacyCitizenRequest } from '../../dtos/request/legacy-citizen.request';
import type { LegacyCitizenResponse } from '../../dtos/response/legacy-citizen.response';
import { LegacyCitizenMapper } from '../../mappers/legacy-citizen.mapper';

@Injectable()
export class CreateLegacyCitizenUseCase {
  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
  ) {}

  public async execute(
    request: CreateLegacyCitizenRequest,
  ): Promise<LegacyCitizenResponse> {
    const citizen = LegacyCitizen.createNew(request);
    const alreadyExists = await this.citizenRepository.existsById(
      citizen.cedula,
    );
    if (alreadyExists) {
      throw new LegacyCitizenAlreadyExistsException(citizen.cedula);
    }

    const created = await this.citizenRepository.create(citizen);
    return LegacyCitizenMapper.toResponse(created);
  }
}
