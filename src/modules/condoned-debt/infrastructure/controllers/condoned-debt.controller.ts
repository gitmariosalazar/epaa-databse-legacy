import { Controller, Get, Query } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CondonedDebtAccountsRequest,
  CondonedDebtFilterRequest,
} from '../../application/dtos/request/condoned-debt-filter.request';
import {
  CondonedDebtAgingBucketResponse,
  CondonedDebtInvoiceResponse,
  CondonedDebtKpiSummaryResponse,
  CondonedDebtYearlyBreakdownResponse,
  PaginatedCondonedDebtAccountsResponse,
} from '../../application/dtos/response/condoned-debt.response';
import { GetCondonedDebtAccountInvoicesUseCase } from '../../application/usecases/get-condoned-debt-account-invoices.use-case';
import { GetCondonedDebtAccountsUseCase } from '../../application/usecases/get-condoned-debt-accounts.use-case';
import { GetCondonedDebtAgingBucketsUseCase } from '../../application/usecases/get-condoned-debt-aging-buckets.use-case';
import { GetCondonedDebtKpiSummaryUseCase } from '../../application/usecases/get-condoned-debt-kpi-summary.use-case';
import { GetCondonedDebtYearlyBreakdownUseCase } from '../../application/usecases/get-condoned-debt-yearly-breakdown.use-case';

export const CONDONED_DEBT_MESSAGE_PATTERNS = {
  KPI_SUMMARY: 'epaa-legacy.condoned-debt.kpi-summary',
  ACCOUNTS: 'epaa-legacy.condoned-debt.accounts',
  ACCOUNT_INVOICES: 'epaa-legacy.condoned-debt.account-invoices',
  YEARLY_BREAKDOWN: 'epaa-legacy.condoned-debt.yearly-breakdown',
  AGING_BUCKETS: 'epaa-legacy.condoned-debt.aging-buckets',
} as const;

@Controller('condoned-debt')
export class CondonedDebtController {
  constructor(
    private readonly getKpiSummaryUseCase: GetCondonedDebtKpiSummaryUseCase,
    private readonly getAccountsUseCase: GetCondonedDebtAccountsUseCase,
    private readonly getAccountInvoicesUseCase: GetCondonedDebtAccountInvoicesUseCase,
    private readonly getYearlyBreakdownUseCase: GetCondonedDebtYearlyBreakdownUseCase,
    private readonly getAgingBucketsUseCase: GetCondonedDebtAgingBucketsUseCase,
  ) {}

  @Get('kpi-summary')
  @MessagePattern(CONDONED_DEBT_MESSAGE_PATTERNS.KPI_SUMMARY)
  public async getKpiSummary(
    @Payload() payload?: CondonedDebtFilterRequest,
    @Query() query?: CondonedDebtFilterRequest,
  ): Promise<CondonedDebtKpiSummaryResponse> {
    const request = this.resolveFilterRequest(payload, query);
    return this.getKpiSummaryUseCase.execute(request);
  }

  @Get('accounts')
  @MessagePattern(CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNTS)
  public async getAccounts(
    @Payload() payload?: CondonedDebtAccountsRequest,
    @Query() query?: CondonedDebtAccountsRequest,
  ): Promise<PaginatedCondonedDebtAccountsResponse> {
    const request = this.resolveAccountsRequest(payload, query);
    return this.getAccountsUseCase.execute(request);
  }

  @Get('account-invoices')
  @MessagePattern(CONDONED_DEBT_MESSAGE_PATTERNS.ACCOUNT_INVOICES)
  public async getAccountInvoices(
    @Payload() payload?: CondonedDebtFilterRequest,
    @Query() query?: CondonedDebtFilterRequest,
  ): Promise<CondonedDebtInvoiceResponse[]> {
    const request = this.resolveFilterRequest(payload, query);
    return this.getAccountInvoicesUseCase.execute(request);
  }

  @Get('yearly-breakdown')
  @MessagePattern(CONDONED_DEBT_MESSAGE_PATTERNS.YEARLY_BREAKDOWN)
  public async getYearlyBreakdown(
    @Payload() payload?: CondonedDebtFilterRequest,
    @Query() query?: CondonedDebtFilterRequest,
  ): Promise<CondonedDebtYearlyBreakdownResponse[]> {
    const request = this.resolveFilterRequest(payload, query);
    return this.getYearlyBreakdownUseCase.execute(request);
  }

  @Get('aging-buckets')
  @MessagePattern(CONDONED_DEBT_MESSAGE_PATTERNS.AGING_BUCKETS)
  public async getAgingBuckets(
    @Payload() payload?: CondonedDebtFilterRequest,
    @Query() query?: CondonedDebtFilterRequest,
  ): Promise<CondonedDebtAgingBucketResponse[]> {
    const request = this.resolveFilterRequest(payload, query);
    return this.getAgingBucketsUseCase.execute(request);
  }

  private resolveFilterRequest(
    payload?: CondonedDebtFilterRequest,
    query?: CondonedDebtFilterRequest,
  ): CondonedDebtFilterRequest {
    if (payload && this.hasFilterFields(payload)) {
      return payload;
    }
    if (query && this.hasFilterFields(query)) {
      return query;
    }
    return {};
  }

  private resolveAccountsRequest(
    payload?: CondonedDebtAccountsRequest,
    query?: CondonedDebtAccountsRequest,
  ): CondonedDebtAccountsRequest {
    if (payload && this.hasAccountsFields(payload)) {
      return payload;
    }
    if (query && this.hasAccountsFields(query)) {
      return query;
    }
    return {};
  }

  private hasFilterFields(value: CondonedDebtFilterRequest): boolean {
    if (typeof value !== 'object') {
      return false;
    }

    return (
      value.startDate !== undefined ||
      value.endDate !== undefined ||
      value.cadastralKey !== undefined ||
      value.clientId !== undefined ||
      value.search !== undefined ||
      value.minMonths !== undefined ||
      value.maxMonths !== undefined
    );
  }

  private hasAccountsFields(value: CondonedDebtAccountsRequest): boolean {
    if (typeof value !== 'object') {
      return false;
    }

    return (
      this.hasFilterFields(value) ||
      value.limit !== undefined ||
      value.offset !== undefined ||
      value.page !== undefined ||
      value.sortBy !== undefined ||
      value.sortOrder !== undefined
    );
  }
}
