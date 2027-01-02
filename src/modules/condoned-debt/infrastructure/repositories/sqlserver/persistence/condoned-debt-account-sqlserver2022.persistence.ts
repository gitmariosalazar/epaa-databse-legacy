import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtAccountRepository } from '../../../../domain/contracts/condoned-debt-account.repository.interface';
import { PaginatedCondonedDebtAccountsModel } from '../../../../domain/schemas/model/condoned-debt-account.model';
import { CondonedDebtAccountsFilter } from '../../../../domain/value-objects/condoned-debt-accounts-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import { parseRequiredNumber } from '../../../adapters/sql-value-parser';
import {
  CondonedDebtAccountSqlRow,
  CondonedDebtCountSqlRow,
} from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2022Queries } from '../queries/condoned-debt-sqlserver2022.queries';

@Injectable()
export class CondonedDebtAccountSQLServer2022Persistence implements ICondonedDebtAccountRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findAccounts(
    filter: CondonedDebtAccountsFilter,
  ): Promise<PaginatedCondonedDebtAccountsModel> {
    const countQuery =
      CondonedDebtSQLServer2022Queries.buildAccountsCountQuery(filter);
    const listQuery =
      CondonedDebtSQLServer2022Queries.buildAccountsListQuery(filter);

    const [countRows, accountRows] = await Promise.all([
      this.databaseService.query<CondonedDebtCountSqlRow>(countQuery.sql, [
        ...countQuery.params,
      ]),
      this.databaseService.query<CondonedDebtAccountSqlRow>(listQuery.sql, [
        ...listQuery.params,
      ]),
    ]);

    const total = parseRequiredNumber(countRows[0]?.total, 0);
    const totalPages = total === 0 ? 0 : Math.ceil(total / filter.limit);

    return {
      items: CondonedDebtSqlAdapter.toAccountModelList(accountRows),
      total,
      limit: filter.limit,
      offset: filter.offset,
      page: filter.page,
      totalPages,
    };
  }
}
