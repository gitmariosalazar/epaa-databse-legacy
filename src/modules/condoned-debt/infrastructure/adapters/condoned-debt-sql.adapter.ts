import { CondonedDebtAccountModel } from '../../domain/schemas/model/condoned-debt-account.model';
import { CondonedDebtAgingBucketModel } from '../../domain/schemas/model/condoned-debt-aging-bucket.model';
import { CondonedDebtInvoiceModel } from '../../domain/schemas/model/condoned-debt-invoice.model';
import { CondonedDebtKpiSummaryModel } from '../../domain/schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtYearlyBreakdownModel } from '../../domain/schemas/model/condoned-debt-yearly-breakdown.model';
import {
  CondonedDebtAccountSqlRow,
  CondonedDebtAgingBucketSqlRow,
  CondonedDebtInvoiceSqlRow,
  CondonedDebtKpiSummarySqlRow,
  CondonedDebtYearlyBreakdownSqlRow,
} from '../interfaces/sql/condoned-debt.sql.interface';
import {
  parseNullableIsoDate,
  parseNullableString,
  parseRequiredNumber,
  parseTrimmedString,
} from './sql-value-parser';

export class CondonedDebtSqlAdapter {
  public static toKpiSummaryModel(
    row: CondonedDebtKpiSummarySqlRow | undefined,
  ): CondonedDebtKpiSummaryModel {
    if (!row) {
      return CondonedDebtKpiSummaryModel.createEmpty();
    }

    return new CondonedDebtKpiSummaryModel({
      totalClients: parseRequiredNumber(row.total_clients),
      totalCadastralKeys: parseRequiredNumber(row.total_cadastral_keys),
      totalAccounts: parseRequiredNumber(row.total_accounts),
      totalOverdueBills: parseRequiredNumber(row.total_overdue_bills),
      totalEpaaValue: parseRequiredNumber(row.total_epaa_value),
      totalThirdPartyValue: parseRequiredNumber(row.total_third_party_value),
      totalOldImprovementsInterest: parseRequiredNumber(
        row.total_old_improvements_interest,
      ),
      totalSurcharge: parseRequiredNumber(row.total_surcharge),
      totalOldSurcharge: parseRequiredNumber(row.total_old_surcharge),
      totalDebtAmount: parseRequiredNumber(row.total_debt_amount),
      averageMonthsPastDue: parseRequiredNumber(row.average_months_past_due),
      minMonthsPastDue: parseRequiredNumber(row.min_months_past_due),
      maxMonthsPastDue: parseRequiredNumber(row.max_months_past_due),
      averageDebtPerAccount: parseRequiredNumber(row.average_debt_per_account),
      maxDebtPerAccount: parseRequiredNumber(row.max_debt_per_account),
      accountsWithSingleMonth: parseRequiredNumber(
        row.accounts_with_single_month,
      ),
      accountsOver6Months: parseRequiredNumber(row.accounts_over_6_months),
      accountsOver12Months: parseRequiredNumber(row.accounts_over_12_months),
      accountsOver24Months: parseRequiredNumber(row.accounts_over_24_months),
      oldestEmissionDate: parseNullableIsoDate(row.oldest_emission_date),
      newestEmissionDate: parseNullableIsoDate(row.newest_emission_date),
      oldestDueDate: parseNullableIsoDate(row.oldest_due_date),
      newestDueDate: parseNullableIsoDate(row.newest_due_date),
      maxDaysSinceDue: parseRequiredNumber(row.max_days_since_due),
      maxDaysSinceEmission: parseRequiredNumber(row.max_days_since_emission),
    });
  }

  public static toAccountModel(
    row: CondonedDebtAccountSqlRow,
  ): CondonedDebtAccountModel {
    return new CondonedDebtAccountModel({
      cadastralKey: parseTrimmedString(row.cadastral_key),
      clientId: parseTrimmedString(row.client_id),
      name: parseNullableString(row.name),
      monthsPastDue: parseRequiredNumber(row.months_past_due),
      totalEpaaValue: parseRequiredNumber(row.total_epaa_value),
      totalThirdPartyValue: parseRequiredNumber(row.total_third_party_value),
      totalOldImprovementsInterest: parseRequiredNumber(
        row.total_old_improvements_interest,
      ),
      totalSurcharge: parseRequiredNumber(row.total_surcharge),
      totalOldSurcharge: parseRequiredNumber(row.total_old_surcharge),
      totalDebtAmount: parseRequiredNumber(row.total_debt_amount),
      oldestEmissionDate: parseNullableIsoDate(row.emision_date_more_old),
      newestEmissionDate: parseNullableIsoDate(row.emision_date_more_recent),
      oldestDueDate: parseNullableIsoDate(row.due_date_more_old),
      newestDueDate: parseNullableIsoDate(row.due_date_more_recent),
      daysSinceDue: parseRequiredNumber(row.days_since_due),
      daysSinceEmission: parseRequiredNumber(row.days_since_emission),
    });
  }

  public static toAccountModelList(
    rows: ReadonlyArray<CondonedDebtAccountSqlRow>,
  ): CondonedDebtAccountModel[] {
    return rows.map((row) => CondonedDebtSqlAdapter.toAccountModel(row));
  }

  public static toInvoiceModel(
    row: CondonedDebtInvoiceSqlRow,
  ): CondonedDebtInvoiceModel {
    return new CondonedDebtInvoiceModel({
      incomeCode: parseRequiredNumber(row.income_code),
      cadastralKey: parseTrimmedString(row.cadastral_key),
      clientId: parseTrimmedString(row.client_id),
      name: parseNullableString(row.name),
      address: parseNullableString(row.address),
      titleCode: parseNullableString(row.title_code),
      emissionDate: parseNullableIsoDate(row.emission_date),
      dueDate: parseNullableIsoDate(row.due_date),
      emissionUser: parseNullableString(row.emission_user),
      condonedFlag: parseNullableString(row.condoned_flag),
      epaaValue: parseRequiredNumber(row.epaa_value),
      thirdPartyValue: parseRequiredNumber(row.third_party_value),
      oldImprovementsInterest: parseRequiredNumber(
        row.old_improvements_interest,
      ),
      surcharge: parseRequiredNumber(row.surcharge),
      oldSurcharge: parseRequiredNumber(row.old_surcharge),
      totalDebtAmount: parseRequiredNumber(row.total_debt_amount),
      daysSinceDue: parseRequiredNumber(row.days_since_due),
      daysSinceEmission: parseRequiredNumber(row.days_since_emission),
    });
  }

  public static toInvoiceModelList(
    rows: ReadonlyArray<CondonedDebtInvoiceSqlRow>,
  ): CondonedDebtInvoiceModel[] {
    return rows.map((row) => CondonedDebtSqlAdapter.toInvoiceModel(row));
  }

  public static toYearlyBreakdownModel(
    row: CondonedDebtYearlyBreakdownSqlRow,
  ): CondonedDebtYearlyBreakdownModel {
    return new CondonedDebtYearlyBreakdownModel({
      year: parseRequiredNumber(row.year),
      totalClients: parseRequiredNumber(row.total_clients),
      totalCadastralKeys: parseRequiredNumber(row.total_cadastral_keys),
      totalOverdueBills: parseRequiredNumber(row.total_overdue_bills),
      totalEpaaValue: parseRequiredNumber(row.total_epaa_value),
      totalThirdPartyValue: parseRequiredNumber(row.total_third_party_value),
      totalOldImprovementsInterest: parseRequiredNumber(
        row.total_old_improvements_interest,
      ),
      totalSurcharge: parseRequiredNumber(row.total_surcharge),
      totalOldSurcharge: parseRequiredNumber(row.total_old_surcharge),
      totalDebtAmount: parseRequiredNumber(row.total_debt_amount),
      oldestEmissionDate: parseNullableIsoDate(row.oldest_emission_date),
      newestEmissionDate: parseNullableIsoDate(row.newest_emission_date),
    });
  }

  public static toYearlyBreakdownModelList(
    rows: ReadonlyArray<CondonedDebtYearlyBreakdownSqlRow>,
  ): CondonedDebtYearlyBreakdownModel[] {
    return rows.map((row) =>
      CondonedDebtSqlAdapter.toYearlyBreakdownModel(row),
    );
  }

  public static toAgingBucketModel(
    row: CondonedDebtAgingBucketSqlRow,
  ): CondonedDebtAgingBucketModel {
    return new CondonedDebtAgingBucketModel({
      bucketOrder: parseRequiredNumber(row.bucket_order),
      bucketCode: parseTrimmedString(row.bucket_code),
      bucketLabel: parseTrimmedString(row.bucket_label),
      accountsCount: parseRequiredNumber(row.accounts_count),
      clientsCount: parseRequiredNumber(row.clients_count),
      totalOverdueBills: parseRequiredNumber(row.total_overdue_bills),
      totalEpaaValue: parseRequiredNumber(row.total_epaa_value),
      totalThirdPartyValue: parseRequiredNumber(row.total_third_party_value),
      totalOldImprovementsInterest: parseRequiredNumber(
        row.total_old_improvements_interest,
      ),
      totalSurcharge: parseRequiredNumber(row.total_surcharge),
      totalDebtAmount: parseRequiredNumber(row.total_debt_amount),
      averageDebtPerAccount: parseRequiredNumber(row.average_debt_per_account),
    });
  }

  public static toAgingBucketModelList(
    rows: ReadonlyArray<CondonedDebtAgingBucketSqlRow>,
  ): CondonedDebtAgingBucketModel[] {
    return rows.map((row) => CondonedDebtSqlAdapter.toAgingBucketModel(row));
  }
}
