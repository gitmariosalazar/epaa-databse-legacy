import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import {
  ILegacyConnectionReadRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyCitizen } from '../../../domain/entities/legacy-citizen.entity';
import {
  LegacyCitizenHasConnectionsException,
  LegacyCitizenNotFoundException,
} from '../../../domain/exceptions/legacy-registry.exceptions';
import type { DeleteLegacyRecordResponse } from '../../dtos/response/legacy-citizen.response';

@Injectable()
export class DeleteLegacyCitizenUseCase {
  constructor(
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenRepository: ILegacyCitizenRepository,
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionReadRepository: ILegacyConnectionReadRepository,
  ) {}

  public async execute(rawCedula: string): Promise<DeleteLegacyRecordResponse> {
    const cedula = LegacyCitizen.normalizeCedula(rawCedula);

    const exists = await this.citizenRepository.existsById(cedula);
    if (!exists) {
      throw new LegacyCitizenNotFoundException(cedula);
    }

    const linkedConnections =
      await this.connectionReadRepository.countByCitizenId(cedula);
    if (linkedConnections > 0) {
      throw new LegacyCitizenHasConnectionsException(cedula, linkedConnections);
    }

    const deleted = await this.citizenRepository.delete(cedula);
    if (!deleted) {
      throw new LegacyCitizenNotFoundException(cedula);
    }

    return {
      deleted: true,
      identifier: cedula,
    };
  }
}
