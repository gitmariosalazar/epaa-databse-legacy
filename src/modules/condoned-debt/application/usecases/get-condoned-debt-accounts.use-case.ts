import { Inject, Injectable } from '@nestjs/common';
import {
  CONDONED_DEBT_ACCOUNT_REPOSITORY,
  type ICondonedDebtAccountRepository,
} from '../../domain/contracts/condoned-debt-account.repository.interface';
import { CondonedDebtAccountsFilter } from '../../domain/value-objects/condoned-debt-accounts-filter.vo';
import { CondonedDebtAccountsRequest } from '../dtos/request/condoned-debt-filter.request';
import { PaginatedCondonedDebtAccountsResponse } from '../dtos/response/condoned-debt.response';
import { CondonedDebtMapper } from '../mappers/condoned-debt.mapper';

@Injectable()
export class GetCondonedDebtAccountsUseCase {
  constructor(
    @Inject(CONDONED_DEBT_ACCOUNT_REPOSITORY)
    private readonly accountRepository: ICondonedDebtAccountRepository,
  ) {}

  public async execute(
    request: CondonedDebtAccountsRequest = {},
  ): Promise<PaginatedCondonedDebtAccountsResponse> {
    const filter = CondonedDebtAccountsFilter.create(request);
    const result = await this.accountRepository.findAccounts(filter);

    return CondonedDebtMapper.toPaginatedAccountsResponse(result);
  }
}
