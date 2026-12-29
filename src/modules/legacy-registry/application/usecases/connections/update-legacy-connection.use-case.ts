import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyCitizenReadRepository,
  LEGACY_CITIZEN_REPOSITORY,
} from '../../../domain/contracts/legacy-citizen.repository.interface';
import {
  ILegacyConnectionRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyConnection } from '../../../domain/entities/legacy-connection.entity';
import {
  LegacyCitizenNotFoundException,
  LegacyConnectionNotFoundException,
} from '../../../domain/exceptions/legacy-registry.exceptions';
import type { UpdateLegacyConnectionRequest } from '../../dtos/request/legacy-connection.request';
import type { LegacyConnectionResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

@Injectable()
export class UpdateLegacyConnectionUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionRepository,
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenReadRepository: ILegacyCitizenReadRepository,
  ) {}

  public async execute(
    request: UpdateLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    const claveCatastral = LegacyConnection.normalizeCadastralKey(
      request?.claveCatastral,
    );
    const patch = LegacyConnection.validateUpdatePatch(request?.data);

    const existing =
      await this.connectionRepository.findByCadastralKey(claveCatastral);
    if (!existing) {
      throw new LegacyConnectionNotFoundException(claveCatastral);
    }

    if (
      patch.cedulaCiudadano &&
      patch.cedulaCiudadano !== existing.cedulaCiudadano
    ) {
      const citizenExists = await this.citizenReadRepository.existsById(
        patch.cedulaCiudadano,
      );
      if (!citizenExists) {
        throw new LegacyCitizenNotFoundException(patch.cedulaCiudadano);
      }
    }

    const updated = await this.connectionRepository.update(
      claveCatastral,
      patch,
    );
    if (!updated) {
      throw new LegacyConnectionNotFoundException(claveCatastral);
    }
    return LegacyConnectionMapper.toResponse(updated);
  }
}
