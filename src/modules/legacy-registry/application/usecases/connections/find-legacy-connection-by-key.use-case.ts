import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyConnectionReadRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyConnection } from '../../../domain/entities/legacy-connection.entity';
import { LegacyConnectionNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { LegacyConnectionResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

@Injectable()
export class FindLegacyConnectionByKeyUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionReadRepository,
  ) {}

  public async execute(
    rawClaveCatastral: string,
  ): Promise<LegacyConnectionResponse> {
    const claveCatastral =
      LegacyConnection.normalizeCadastralKey(rawClaveCatastral);
    const connection =
      await this.connectionRepository.findByCadastralKey(claveCatastral);
    if (!connection) {
      throw new LegacyConnectionNotFoundException(claveCatastral);
    }
    return LegacyConnectionMapper.toResponse(connection);
  }
}
