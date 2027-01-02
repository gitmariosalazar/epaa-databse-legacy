import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtInvoiceRepository } from '../../../../domain/contracts/condoned-debt-invoice.repository.interface';
import { CondonedDebtInvoiceModel } from '../../../../domain/schemas/model/condoned-debt-invoice.model';
import { CondonedDebtAccountLookupFilter } from '../../../../domain/value-objects/condoned-debt-account-lookup-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import { CondonedDebtInvoiceSqlRow } from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2000Queries } from '../queries/condoned-debt-sqlserver2000.queries';

@Injectable()
export class CondonedDebtInvoiceSQLServer2000Persistence implements ICondonedDebtInvoiceRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findAccountInvoices(
    filter: CondonedDebtAccountLookupFilter,
  ): Promise<CondonedDebtInvoiceModel[]> {
    const query =
      CondonedDebtSQLServer2000Queries.buildAccountInvoicesQuery(filter);
    const rows =
      await this.databaseService.query<CondonedDebtInvoiceSqlRow>(query);

    return CondonedDebtSqlAdapter.toInvoiceModelList(rows);
  }
}
