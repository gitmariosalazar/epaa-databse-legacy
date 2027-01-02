export type SqlNumericValue =
  | number
  | string
  | bigint
  | Buffer
  | null
  | undefined;
export type SqlStringValue =
  | string
  | number
  | bigint
  | Buffer
  | null
  | undefined;
export type SqlDateValue = Date | string | number | Buffer | null | undefined;

export interface CondonedDebtCountSqlRow {
  readonly total?: SqlNumericValue;
}

export interface CondonedDebtKpiSummarySqlRow {
  readonly total_clients?: SqlNumericValue;
  readonly total_cadastral_keys?: SqlNumericValue;
  readonly total_accounts?: SqlNumericValue;
  readonly total_overdue_bills?: SqlNumericValue;
  readonly total_epaa_value?: SqlNumericValue;
  readonly total_third_party_value?: SqlNumericValue;
  readonly total_old_improvements_interest?: SqlNumericValue;
  readonly total_surcharge?: SqlNumericValue;
  readonly total_old_surcharge?: SqlNumericValue;
  readonly total_debt_amount?: SqlNumericValue;
  readonly average_months_past_due?: SqlNumericValue;
  readonly min_months_past_due?: SqlNumericValue;
  readonly max_months_past_due?: SqlNumericValue;
  readonly average_debt_per_account?: SqlNumericValue;
  readonly max_debt_per_account?: SqlNumericValue;
  readonly accounts_with_single_month?: SqlNumericValue;
  readonly accounts_over_6_months?: SqlNumericValue;
  readonly accounts_over_12_months?: SqlNumericValue;
  readonly accounts_over_24_months?: SqlNumericValue;
  readonly oldest_emission_date?: SqlDateValue;
  readonly newest_emission_date?: SqlDateValue;
  readonly oldest_due_date?: SqlDateValue;
  readonly newest_due_date?: SqlDateValue;
  readonly max_days_since_due?: SqlNumericValue;
  readonly max_days_since_emission?: SqlNumericValue;
}

export interface CondonedDebtAccountSqlRow {
  readonly cadastral_key?: SqlStringValue;
  readonly client_id?: SqlStringValue;
  readonly name?: SqlStringValue;
  readonly months_past_due?: SqlNumericValue;
  readonly total_epaa_value?: SqlNumericValue;
  readonly total_third_party_value?: SqlNumericValue;
  readonly total_old_improvements_interest?: SqlNumericValue;
  readonly total_surcharge?: SqlNumericValue;
  readonly total_old_surcharge?: SqlNumericValue;
  readonly total_debt_amount?: SqlNumericValue;
  readonly emision_date_more_old?: SqlDateValue;
  readonly emision_date_more_recent?: SqlDateValue;
  readonly due_date_more_old?: SqlDateValue;
  readonly due_date_more_recent?: SqlDateValue;
  readonly days_since_due?: SqlNumericValue;
  readonly days_since_emission?: SqlNumericValue;
}

export interface CondonedDebtInvoiceSqlRow {
  readonly income_code?: SqlNumericValue;
  readonly cadastral_key?: SqlStringValue;
  readonly client_id?: SqlStringValue;
  readonly name?: SqlStringValue;
  readonly address?: SqlStringValue;
  readonly title_code?: SqlStringValue;
  readonly emission_date?: SqlDateValue;
  readonly due_date?: SqlDateValue;
  readonly emission_user?: SqlStringValue;
  readonly condoned_flag?: SqlStringValue;
  readonly epaa_value?: SqlNumericValue;
  readonly third_party_value?: SqlNumericValue;
  readonly old_improvements_interest?: SqlNumericValue;
  readonly surcharge?: SqlNumericValue;
  readonly old_surcharge?: SqlNumericValue;
  readonly total_debt_amount?: SqlNumericValue;
  readonly days_since_due?: SqlNumericValue;
  readonly days_since_emission?: SqlNumericValue;
}

export interface CondonedDebtYearlyBreakdownSqlRow {
  readonly year?: SqlNumericValue;
  readonly total_clients?: SqlNumericValue;
  readonly total_cadastral_keys?: SqlNumericValue;
  readonly total_overdue_bills?: SqlNumericValue;
  readonly total_epaa_value?: SqlNumericValue;
  readonly total_third_party_value?: SqlNumericValue;
  readonly total_old_improvements_interest?: SqlNumericValue;
  readonly total_surcharge?: SqlNumericValue;
  readonly total_old_surcharge?: SqlNumericValue;
  readonly total_debt_amount?: SqlNumericValue;
  readonly oldest_emission_date?: SqlDateValue;
  readonly newest_emission_date?: SqlDateValue;
}

export interface CondonedDebtAgingBucketSqlRow {
  readonly bucket_order?: SqlNumericValue;
  readonly bucket_code?: SqlStringValue;
  readonly bucket_label?: SqlStringValue;
  readonly accounts_count?: SqlNumericValue;
  readonly clients_count?: SqlNumericValue;
  readonly total_overdue_bills?: SqlNumericValue;
  readonly total_epaa_value?: SqlNumericValue;
  readonly total_third_party_value?: SqlNumericValue;
  readonly total_old_improvements_interest?: SqlNumericValue;
  readonly total_surcharge?: SqlNumericValue;
  readonly total_debt_amount?: SqlNumericValue;
  readonly average_debt_per_account?: SqlNumericValue;
}
