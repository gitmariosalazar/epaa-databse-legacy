import {
  DailyCollectorSummary,
  DailyGroupedReport,
  DailyPaymentMethodReport,
  FullBreakdownReport,
} from '../../../../domain/schemas/dto/response/entry-data.response';
import {
  DailyCollectorSummarySQLResult,
  DailyGroupedReportSQLResult,
  DailyPaymentMethodReportSQLResult,
  FacilitoDailyCollectionDetailSqlResult,
  FullBreakdownReportSQLResult,
} from '../../../interfaces/sql/entry-data.sql.response';
import { FacilitoDailyCollectionDetail } from '../../../../domain/schemas/dto/response/entry-data.response';

export class SQLServerAccountingEntryDataAdapter {
  static toDomainDailyGroupedReport(
    data: DailyGroupedReportSQLResult,
  ): DailyGroupedReport {
    return {
      day: data.day,
      date: data.date,
      collector: data.collector,
      titleCode: data.title_code,
      paymentMethod: data.payment_method,
      status: data.status,
      titleValue: data.title_value,
      thirdPartyValue: data.third_party_value,
      surchargeValue: data.surcharge_value,
      ...(data.interest_value !== undefined
        ? { interestValue: data.interest_value }
        : {}),
      trashRateValue: data.trash_rate_value,
      discountTrashRateValue: data.discount_trash_rate_value,
      totalValue: data.total_value,
      recordCount: data.record_count,
      detailValue: data.detail_value,
      validate: data.validate,
      difference: data.difference,
    };
  }

  static toDomainFacilitoDailyCollectionDetail(
    data: FacilitoDailyCollectionDetailSqlResult,
  ): FacilitoDailyCollectionDetail {
    return {
      day: data.day,
      date: data.date,
      paymentDatetime: data.payment_datetime,
      incomeCode: data.income_code,
      clientId: data.client_id,
      clientName: data.client_name,
      cadastralKey: data.cadastral_key,
      collector: data.collector,
      titleCode: data.title_code,
      titleNumber: data.title_number,
      invoiceSeries: data.invoice_series,
      invoiceNumber: data.invoice_number,
      paymentMethod: data.payment_method,
      status: data.status,
      titleValue: data.title_value,
      thirdPartyValue: data.third_party_value,
      surchargeValue: data.surcharge_value,
      interestValue: data.interest_value,
      trashRateValue: data.trash_rate_value,
      discountTrashRateValue: data.discount_trash_rate_value,
      totalValue: data.total_value,
      detailValue: data.detail_value,
      validate: data.validate,
      difference: data.difference,
    };
  }

  static toDomainDailyCollectorSummary(
    data: DailyCollectorSummarySQLResult,
  ): DailyCollectorSummary {
    return {
      date: data.date,
      collector: data.collector,
      totalCollected: data.total_collected,
      paymentCount: data.payment_count,
      titleValue: data.title_value,
      thirdPartyValue: data.third_party_value,
      surchargeValue: data.surcharge_value,
      trashRateValue: data.trash_rate_value,
      discountTrashRateValue: data.discount_trash_rate_value,
      detailValue: data.detail_value,
      validate: data.validate,
      difference: data.difference,
    };
  }

  static toDomainDailyPaymentMethodReport(
    data: DailyPaymentMethodReportSQLResult,
  ): DailyPaymentMethodReport {
    return {
      date: data.date,
      paymentMethod: data.payment_method,
      status: data.status,
      total: data.total,
      recordCount: data.record_count,
      titleValue: data.title_value,
      thirdPartyValue: data.third_party_value,
      surchargeValue: data.surcharge_value,
      trashRateValue: data.trash_rate_value,
      discountTrashRateValue: data.discount_trash_rate_value,
      detailValue: data.detail_value,
      validate: data.validate,
      difference: data.difference,
    };
  }

  static toDomainFullBreakdownReport(
    data: FullBreakdownReportSQLResult,
  ): FullBreakdownReport {
    return {
      date: data.date,
      collector: data.collector,
      titleCode: data.title_code,
      paymentMethod: data.payment_method,
      status: data.status,
      titleValue: data.title_value,
      thirdPartyValue: data.third_party_value,
      surchargeValue: data.surcharge_value,
      trashRateValue: data.trash_rate_value,
      discountTrashRateValue: data.discount_trash_rate_value,
      grandTotal: data.grand_total,
      incomeCount: data.income_count,
      detailValue: data.detail_value,
      validate: data.validate,
      difference: data.difference,
    };
  }
}
