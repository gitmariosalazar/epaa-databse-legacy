import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyConnectionReadRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import type { LegacyConnectionResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

@Injectable()
export class FindLegacyConnectionsByCitizenUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionReadRepository,
  ) {}

  public async execute(rawCedula: string): Promise<LegacyConnectionResponse[]> {
    const cedula = LegacyCitizen.normalizeCedula(rawCedula);
    const connections = await this.connectionRepository.findByCitizenId(cedula);
    return LegacyConnectionMapper.toResponseList(connections);
  }
}
