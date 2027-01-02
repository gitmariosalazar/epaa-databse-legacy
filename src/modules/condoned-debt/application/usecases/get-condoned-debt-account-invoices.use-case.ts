import { Inject, Injectable } from '@nestjs/common';
import {
  CONDONED_DEBT_INVOICE_REPOSITORY,
  type ICondonedDebtInvoiceRepository,
} from '../../domain/contracts/condoned-debt-invoice.repository.interface';
import { CondonedDebtAccountLookupFilter } from '../../domain/value-objects/condoned-debt-account-lookup-filter.vo';
import { CondonedDebtFilterRequest } from '../dtos/request/condoned-debt-filter.request';
import { CondonedDebtInvoiceResponse } from '../dtos/response/condoned-debt.response';
import { CondonedDebtMapper } from '../mappers/condoned-debt.mapper';

@Injectable()
export class GetCondonedDebtAccountInvoicesUseCase {
  constructor(
    @Inject(CONDONED_DEBT_INVOICE_REPOSITORY)
    private readonly invoiceRepository: ICondonedDebtInvoiceRepository,
  ) {}

  public async execute(
    request: CondonedDebtFilterRequest = {},
  ): Promise<CondonedDebtInvoiceResponse[]> {
    const filter = CondonedDebtAccountLookupFilter.create(request);
    const models = await this.invoiceRepository.findAccountInvoices(filter);

    return CondonedDebtMapper.toInvoiceResponseList(models);
  }
}
