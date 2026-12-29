export class DateRangeParams {
  public startDate: string; // ISO string: '2026-02-01T00:00:00.000Z'
  public endDate: string; // ISO string: '2026-02-28T23:59:59.999Z'

  constructor(startDate: string, endDate: string) {
    this.startDate = startDate;
    this.endDate = endDate;
  }
}

export interface DailyGroupedReport {
  day: string; // YYYYMMDD  e.g. '20260201'
  date: string; // YYYY-MM-DD e.g. '2026-02-01'
  collector: string; // User_Cobro
  titleCode: string; // Cod_Titulo_Datos
  paymentMethod: string; // FormaDePago
  status: string; // Estado_Ingreso

  titleValue: number; // SUM(Valor_Titulo)
  thirdPartyValue: number; // SUM(ValorTerceros)
  surchargeValue: number; // SUM(Recargo)
  interestValue?: number; // SUM(Intereses)
  trashRateValue: number; // SUM(tasa_basura)
  discountTrashRateValue: number; // SUM(descuento) descuento de tasa de basura
  totalValue: number; // SUM of all four above
  recordCount: number; // COUNT(Cod_Ingreso)
  detailValue: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface FacilitoDailyCollectionDetail {
  day: string; // VARCHAR(8)  - ej. '20261208'
  date: string; // VARCHAR(10) - ej. '2026-12-08'
  paymentDatetime: string; // VARCHAR(19) - ej. '2026-12-07 16:30:00'
  incomeCode: number; // Cod_Ingreso (si en tu BD es VARCHAR/GUID, ajusta a string)
  clientId: number | string | null; // CodCliente_Ingreso
  clientName: string | null; // LTRIM(RTRIM(nombre))
  cadastralKey: string | null; // LTRIM(RTRIM(ClaveCatastral))
  collector: string | null; // User_Cobro ('Facilito')
  titleCode: string | null; // Cod_Titulo_Datos
  titleNumber: number | string | null; // NumeroTitulo
  invoiceSeries: string | null; // LTRIM(RTRIM(NumeroSerie))
  invoiceNumber: string | null; // LTRIM(RTRIM(NumeroFactura))
  paymentMethod: string | null; // FormaDePago
  status: string | null; // Estado_Ingreso
  titleValue: number; // ROUND(COALESCE(Valor_Titulo, 0), 2)
  thirdPartyValue: number; // ROUND(COALESCE(ValorTerceros, 0), 2)
  surchargeValue: number; // ROUND(COALESCE(Recargo, 0), 2)
  interestValue: number; // ROUND(COALESCE(Intereses, 0), 2)
  trashRateValue: number; // ROUND(COALESCE(tasa_basura, 0), 2)
  discountTrashRateValue: number; // ROUND(COALESCE(descuento_tb, 0), 2)
  totalValue: number; // Suma calculada redondeada a 2 decimales
  detailValue: number; // ROUND(COALESCE(SUM(Valor), 0), 2)
  validate: 'OK' | 'DIFERENCIA'; // CASE WHEN ABS(...) < 0.01 THEN 'OK' ELSE 'DIFERENCIA'
  difference: number; // ROUND((title_value + trash_rate_value) - detail_value, 2)
}

export interface DailyCollectorSummary {
  date: string; // YYYY-MM-DD
  collector: string; // User_Cobro

  totalCollected: number; // Grand total (all value components)
  paymentCount: number; // COUNT(Cod_Ingreso)

  titleValue: number; // SUM(Valor_Titulo)
  thirdPartyValue: number; // SUM(ValorTerceros)
  surchargeValue: number; // SUM(Recargo)
  trashRateValue: number; // SUM(tasa_basura)
  discountTrashRateValue: number; // SUM(descuento) descuento de tasa de basura
  detailValue: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface DailyPaymentMethodReport {
  date: string; // YYYY-MM-DD
  paymentMethod: string; // FormaDePago
  status: string; // Estado_Ingreso

  total: number; // Grand total (all value components)
  recordCount: number; // COUNT(Cod_Ingreso)

  titleValue: number; // SUM(Valor_Titulo)
  thirdPartyValue: number; // SUM(ValorTerceros)
  surchargeValue: number; // SUM(Recargo)
  trashRateValue: number; // SUM(tasa_basura)
  discountTrashRateValue: number; // SUM(descuento) descuento de tasa de basura
  detailValue: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface FullBreakdownReport {
  date: string; // YYYY-MM-DD
  collector: string; // User_Cobro
  titleCode: string; // Cod_Titulo_Datos
  paymentMethod: string; // FormaDePago
  status: string; // Estado_Ingreso

  titleValue: number; // SUM(Valor_Titulo)
  thirdPartyValue: number; // SUM(ValorTerceros)
  surchargeValue: number; // SUM(Recargo)
  trashRateValue: number; // SUM(tasa_basura)
  discountTrashRateValue: number; // SUM(descuento) descuento de tasa de basura
  grandTotal: number; // SUM of all four main components
  incomeCount: number; // COUNT(DISTINCT Cod_Ingreso)
  detailValue: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export type AnyIncomeReport =
  | DailyGroupedReport
  | DailyCollectorSummary
  | DailyPaymentMethodReport
  | FullBreakdownReport;
