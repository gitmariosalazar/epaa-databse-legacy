import {
  CondonedDebtAccountModel,
  PaginatedCondonedDebtAccountsModel,
} from '../../domain/schemas/model/condoned-debt-account.model';
import { CondonedDebtAgingBucketModel } from '../../domain/schemas/model/condoned-debt-aging-bucket.model';
import { CondonedDebtInvoiceModel } from '../../domain/schemas/model/condoned-debt-invoice.model';
import { CondonedDebtKpiSummaryModel } from '../../domain/schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtYearlyBreakdownModel } from '../../domain/schemas/model/condoned-debt-yearly-breakdown.model';
import {
  CondonedDebtAccountResponse,
  CondonedDebtAgingBucketResponse,
  CondonedDebtInvoiceResponse,
  CondonedDebtKpiSummaryResponse,
  CondonedDebtYearlyBreakdownResponse,
  PaginatedCondonedDebtAccountsResponse,
} from '../dtos/response/condoned-debt.response';

export class CondonedDebtMapper {
  public static toKpiSummaryResponse(
    model: CondonedDebtKpiSummaryModel,
  ): CondonedDebtKpiSummaryResponse {
    return {
      totalClients: model.totalClients,
      totalCadastralKeys: model.totalCadastralKeys,
      totalAccounts: model.totalAccounts,
      totalOverdueBills: model.totalOverdueBills,
      totalEpaaValue: model.totalEpaaValue,
      totalThirdPartyValue: model.totalThirdPartyValue,
      totalOldImprovementsInterest: model.totalOldImprovementsInterest,
      totalSurcharge: model.totalSurcharge,
      totalOldSurcharge: model.totalOldSurcharge,
      totalDebtAmount: model.totalDebtAmount,
      averageMonthsPastDue: model.averageMonthsPastDue,
      minMonthsPastDue: model.minMonthsPastDue,
      maxMonthsPastDue: model.maxMonthsPastDue,
      averageDebtPerAccount: model.averageDebtPerAccount,
      maxDebtPerAccount: model.maxDebtPerAccount,
      accountsWithSingleMonth: model.accountsWithSingleMonth,
      accountsOver6Months: model.accountsOver6Months,
      accountsOver12Months: model.accountsOver12Months,
      accountsOver24Months: model.accountsOver24Months,
      oldestEmissionDate: model.oldestEmissionDate,
      newestEmissionDate: model.newestEmissionDate,
      oldestDueDate: model.oldestDueDate,
      newestDueDate: model.newestDueDate,
      maxDaysSinceDue: model.maxDaysSinceDue,
      maxDaysSinceEmission: model.maxDaysSinceEmission,
    };
  }

  public static toAccountResponse(
    model: CondonedDebtAccountModel,
  ): CondonedDebtAccountResponse {
    return {
      cadastralKey: model.cadastralKey,
      clientId: model.clientId,
      name: model.name,
      monthsPastDue: model.monthsPastDue,
      totalEpaaValue: model.totalEpaaValue,
      totalThirdPartyValue: model.totalThirdPartyValue,
      totalOldImprovementsInterest: model.totalOldImprovementsInterest,
      totalSurcharge: model.totalSurcharge,
      totalOldSurcharge: model.totalOldSurcharge,
      totalDebtAmount: model.totalDebtAmount,
      oldestEmissionDate: model.oldestEmissionDate,
      newestEmissionDate: model.newestEmissionDate,
      oldestDueDate: model.oldestDueDate,
      newestDueDate: model.newestDueDate,
      daysSinceDue: model.daysSinceDue,
      daysSinceEmission: model.daysSinceEmission,
    };
  }

  public static toPaginatedAccountsResponse(
    pageModel: PaginatedCondonedDebtAccountsModel,
  ): PaginatedCondonedDebtAccountsResponse {
    return {
      items: pageModel.items.map((item) =>
        CondonedDebtMapper.toAccountResponse(item),
      ),
      total: pageModel.total,
      limit: pageModel.limit,
      offset: pageModel.offset,
      page: pageModel.page,
      totalPages: pageModel.totalPages,
    };
  }

  public static toInvoiceResponse(
    model: CondonedDebtInvoiceModel,
  ): CondonedDebtInvoiceResponse {
    return {
      incomeCode: model.incomeCode,
      cadastralKey: model.cadastralKey,
      clientId: model.clientId,
      name: model.name,
      address: model.address,
      titleCode: model.titleCode,
      emissionDate: model.emissionDate,
      dueDate: model.dueDate,
      emissionUser: model.emissionUser,
      condonedFlag: model.condonedFlag,
      epaaValue: model.epaaValue,
      thirdPartyValue: model.thirdPartyValue,
      oldImprovementsInterest: model.oldImprovementsInterest,
      surcharge: model.surcharge,
      oldSurcharge: model.oldSurcharge,
      totalDebtAmount: model.totalDebtAmount,
      daysSinceDue: model.daysSinceDue,
      daysSinceEmission: model.daysSinceEmission,
    };
  }

  public static toInvoiceResponseList(
    models: ReadonlyArray<CondonedDebtInvoiceModel>,
  ): CondonedDebtInvoiceResponse[] {
    return models.map((model) => CondonedDebtMapper.toInvoiceResponse(model));
  }

  public static toYearlyBreakdownResponse(
    model: CondonedDebtYearlyBreakdownModel,
  ): CondonedDebtYearlyBreakdownResponse {
    return {
      year: model.year,
      totalClients: model.totalClients,
      totalCadastralKeys: model.totalCadastralKeys,
      totalOverdueBills: model.totalOverdueBills,
      totalEpaaValue: model.totalEpaaValue,
      totalThirdPartyValue: model.totalThirdPartyValue,
      totalOldImprovementsInterest: model.totalOldImprovementsInterest,
      totalSurcharge: model.totalSurcharge,
      totalOldSurcharge: model.totalOldSurcharge,
      totalDebtAmount: model.totalDebtAmount,
      oldestEmissionDate: model.oldestEmissionDate,
      newestEmissionDate: model.newestEmissionDate,
    };
  }

  public static toYearlyBreakdownResponseList(
    models: ReadonlyArray<CondonedDebtYearlyBreakdownModel>,
  ): CondonedDebtYearlyBreakdownResponse[] {
    return models.map((model) =>
      CondonedDebtMapper.toYearlyBreakdownResponse(model),
    );
  }

  public static toAgingBucketResponse(
    model: CondonedDebtAgingBucketModel,
  ): CondonedDebtAgingBucketResponse {
    return {
      bucketOrder: model.bucketOrder,
      bucketCode: model.bucketCode,
      bucketLabel: model.bucketLabel,
      accountsCount: model.accountsCount,
      clientsCount: model.clientsCount,
      totalOverdueBills: model.totalOverdueBills,
      totalEpaaValue: model.totalEpaaValue,
      totalThirdPartyValue: model.totalThirdPartyValue,
      totalOldImprovementsInterest: model.totalOldImprovementsInterest,
      totalSurcharge: model.totalSurcharge,
      totalDebtAmount: model.totalDebtAmount,
      averageDebtPerAccount: model.averageDebtPerAccount,
    };
  }

  public static toAgingBucketResponseList(
    models: ReadonlyArray<CondonedDebtAgingBucketModel>,
  ): CondonedDebtAgingBucketResponse[] {
    return models.map((model) =>
      CondonedDebtMapper.toAgingBucketResponse(model),
    );
  }
}
