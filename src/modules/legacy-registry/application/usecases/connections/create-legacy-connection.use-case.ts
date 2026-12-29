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
  LegacyConnectionAlreadyExistsException,
} from '../../../domain/exceptions/legacy-registry.exceptions';
import type { CreateLegacyConnectionRequest } from '../../dtos/request/legacy-connection.request';
import type { LegacyConnectionResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

@Injectable()
export class CreateLegacyConnectionUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionRepository,
    @Inject(LEGACY_CITIZEN_REPOSITORY)
    private readonly citizenReadRepository: ILegacyCitizenReadRepository,
  ) {}

  public async execute(
    request: CreateLegacyConnectionRequest,
  ): Promise<LegacyConnectionResponse> {
    const connection = LegacyConnection.createNew(request);

    const citizenExists = await this.citizenReadRepository.existsById(
      connection.cedulaCiudadano,
    );
    if (!citizenExists) {
      throw new LegacyCitizenNotFoundException(connection.cedulaCiudadano);
    }

    const alreadyExists =
      await this.connectionRepository.existsByCadastralKeyOrSectorAccount(
        connection.claveCatastral,
        connection.sector,
        connection.cuenta,
      );
    if (alreadyExists) {
      throw new LegacyConnectionAlreadyExistsException(
        connection.claveCatastral,
        connection.sector,
        connection.cuenta,
      );
    }

    const created = await this.connectionRepository.create(connection);
    return LegacyConnectionMapper.toResponse(created);
  }
}
