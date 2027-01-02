import { PaginatedCondonedDebtAccountsModel } from '../schemas/model/condoned-debt-account.model';
import { CondonedDebtAccountsFilter } from '../value-objects/condoned-debt-accounts-filter.vo';

export const CONDONED_DEBT_ACCOUNT_REPOSITORY = Symbol(
  'CONDONED_DEBT_ACCOUNT_REPOSITORY',
);

export interface ICondonedDebtAccountRepository {
  findAccounts(
    filter: CondonedDebtAccountsFilter,
  ): Promise<PaginatedCondonedDebtAccountsModel>;
}
