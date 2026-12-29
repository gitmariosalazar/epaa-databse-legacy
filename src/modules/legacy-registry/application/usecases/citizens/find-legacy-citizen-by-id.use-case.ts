import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenReadRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { LegacyCitizenResponse } from '../../dtos/response/legacy-citizen.response';
import { LegacyCitizenMapper } from '../../mappers/legacy-citizen.mapper';

@Injectable()
export class FindLegacyCitizenByIdUseCase {
  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenReadRepository,
  ) {}

  public async execute(rawCedula: string): Promise<LegacyCitizenResponse> {
    const cedula = LegacyCitizen.normalizeCedula(rawCedula);
    const citizen = await this.citizenRepository.findById(cedula);
    if (!citizen) {
      throw new LegacyCitizenNotFoundException(cedula);
    }
    return LegacyCitizenMapper.toResponse(citizen);
  }
}
