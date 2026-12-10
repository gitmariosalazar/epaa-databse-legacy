import {
  DateRangeParams,
  DailyGroupedReport,
  DailyCollectorSummary,
  DailyPaymentMethodReport,
  FullBreakdownReport,
  FacilitoDailyCollectionDetail,
} from '../schemas/dto/response/entry-data.response';

export interface InterfaceEntryDataRepository {
  getDailyGroupedReport(params: DateRangeParams): Promise<DailyGroupedReport[]>;
  getFacilitoGroupedReportByDate(date: string): Promise<DailyGroupedReport[]>;
  getFacilitoDailyCollectionDetailByDate(
    date: string,
  ): Promise<FacilitoDailyCollectionDetail[]>;

  getDailyCollectorSummary(
    params: DateRangeParams,
  ): Promise<DailyCollectorSummary[]>;

  getDailyPaymentMethodReport(
    params: DateRangeParams,
  ): Promise<DailyPaymentMethodReport[]>;

  getFullBreakdownReport(
    params: DateRangeParams,
  ): Promise<FullBreakdownReport[]>;
}
