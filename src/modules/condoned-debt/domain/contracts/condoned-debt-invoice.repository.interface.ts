import { CondonedDebtInvoiceModel } from '../schemas/model/condoned-debt-invoice.model';
import { CondonedDebtAccountLookupFilter } from '../value-objects/condoned-debt-account-lookup-filter.vo';

export const CONDONED_DEBT_INVOICE_REPOSITORY = Symbol(
  'CONDONED_DEBT_INVOICE_REPOSITORY',
);

export interface ICondonedDebtInvoiceRepository {
  findAccountInvoices(
    filter: CondonedDebtAccountLookupFilter,
  ): Promise<CondonedDebtInvoiceModel[]>;
}
