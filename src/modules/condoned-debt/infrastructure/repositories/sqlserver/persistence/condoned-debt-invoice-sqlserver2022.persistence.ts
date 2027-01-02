import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ICondonedDebtInvoiceRepository } from '../../../../domain/contracts/condoned-debt-invoice.repository.interface';
import { CondonedDebtInvoiceModel } from '../../../../domain/schemas/model/condoned-debt-invoice.model';
import { CondonedDebtAccountLookupFilter } from '../../../../domain/value-objects/condoned-debt-account-lookup-filter.vo';
import { CondonedDebtSqlAdapter } from '../../../adapters/condoned-debt-sql.adapter';
import { CondonedDebtInvoiceSqlRow } from '../../../interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2022Queries } from '../queries/condoned-debt-sqlserver2022.queries';

@Injectable()
export class CondonedDebtInvoiceSQLServer2022Persistence implements ICondonedDebtInvoiceRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findAccountInvoices(
    filter: CondonedDebtAccountLookupFilter,
  ): Promise<CondonedDebtInvoiceModel[]> {
    const { sql, params } =
      CondonedDebtSQLServer2022Queries.buildAccountInvoicesQuery(filter);
    const rows = await this.databaseService.query<CondonedDebtInvoiceSqlRow>(
      sql,
      [...params],
    );

    return CondonedDebtSqlAdapter.toInvoiceModelList(rows);
  }
}
