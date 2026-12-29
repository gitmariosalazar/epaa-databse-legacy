import { Inject, Injectable } from '@nestjs/common';
import {
  ILegacyConnectionReadRepository,
  LEGACY_CONNECTION_REPOSITORY,
} from '../../../domain/contracts/legacy-connection.repository.interface';
import { LegacyConnectionFilter } from '../../../domain/value-objects/pagination-filter.vo';
import type { FindLegacyConnectionsRequest } from '../../dtos/request/legacy-connection.request';
import type { PaginatedLegacyConnectionsResponse } from '../../dtos/response/legacy-connection.response';
import { LegacyConnectionMapper } from '../../mappers/legacy-connection.mapper';

@Injectable()
export class FindAllLegacyConnectionsUseCase {
  constructor(
    @Inject(LEGACY_CONNECTION_REPOSITORY)
    private readonly connectionRepository: ILegacyConnectionReadRepository,
  ) {}

  public async execute(
    request: FindLegacyConnectionsRequest = {},
  ): Promise<PaginatedLegacyConnectionsResponse> {
    const filter = LegacyConnectionFilter.create(request);
    const result = await this.connectionRepository.findAll(filter);
    return LegacyConnectionMapper.toPaginatedResponse(result);
  }
}
