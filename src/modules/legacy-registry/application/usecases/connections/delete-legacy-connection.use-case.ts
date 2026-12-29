import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyConnectionRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyConnection } from '../../../domain/entities/legacy-connection.entity';
import { LegacyConnectionNotFoundException } from '../../../domain/exceptions/legacy-registry.exceptions';
import type { DeleteLegacyRecordResponse } from '../../dtos/response/legacy-citizen.response';

@Injectable()
export class DeleteLegacyConnectionUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionRepository,
  ) {}

  public async execute(
    rawClaveCatastral: string,
  ): Promise<DeleteLegacyRecordResponse> {
    const claveCatastral =
      LegacyConnection.normalizeCadastralKey(rawClaveCatastral);

    const existing =
      await this.connectionRepository.findByCadastralKey(claveCatastral);
    if (!existing) {
      throw new LegacyConnectionNotFoundException(claveCatastral);
    }

    const deleted = await this.connectionRepository.delete(claveCatastral);
    if (!deleted) {
      throw new LegacyConnectionNotFoundException(claveCatastral);
    }

    return {
      deleted: true,
      identifier: claveCatastral,
    };
  }
}
