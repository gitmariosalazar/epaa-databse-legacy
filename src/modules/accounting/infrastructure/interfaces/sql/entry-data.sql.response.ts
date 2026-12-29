export interface DailyGroupedReportSQLResult {
  day: string; // YYYYMMDD  e.g. '20260201'
  date: string; // YYYY-MM-DD e.g. '2026-02-01'
  collector: string; // User_Cobro
  title_code: string; // Cod_Titulo_Datos
  payment_method: string; // FormaDePago
  status: string; // Estado_Ingreso

  title_value: number; // SUM(Valor_Titulo)
  third_party_value: number; // SUM(ValorTerceros)
  surcharge_value: number; // SUM(Recargo)
  interest_value?: number; // SUM(Intereses)
  trash_rate_value: number; // SUM(tasa_basura)
  discount_trash_rate_value: number; // SUM(descuento) descuento de tasa de basura
  total_value: number; // SUM of all four above
  record_count: number; // COUNT(Cod_Ingreso)
  detail_value: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface FacilitoDailyCollectionDetailSqlResult {
  day: string; // VARCHAR(8)  - ej. '20261208'
  date: string; // VARCHAR(10) - ej. '2026-12-08'
  payment_datetime: string; // VARCHAR(19) - ej. '2026-12-07 16:30:00'
  income_code: number; // Cod_Ingreso (si en tu BD es VARCHAR/GUID, ajusta a string)
  client_id: number | string | null; // CodCliente_Ingreso
  client_name: string | null; // LTRIM(RTRIM(nombre))
  cadastral_key: string | null; // LTRIM(RTRIM(ClaveCatastral))
  collector: string | null; // User_Cobro ('Facilito')
  title_code: string | null; // Cod_Titulo_Datos
  title_number: number | string | null; // NumeroTitulo
  invoice_series: string | null; // LTRIM(RTRIM(NumeroSerie))
  invoice_number: string | null; // LTRIM(RTRIM(NumeroFactura))
  payment_method: string | null; // FormaDePago
  status: string | null; // Estado_Ingreso
  title_value: number; // ROUND(COALESCE(Valor_Titulo, 0), 2)
  third_party_value: number; // ROUND(COALESCE(ValorTerceros, 0), 2)
  surcharge_value: number; // ROUND(COALESCE(Recargo, 0), 2)
  interest_value: number; // ROUND(COALESCE(Intereses, 0), 2)
  trash_rate_value: number; // ROUND(COALESCE(tasa_basura, 0), 2)
  discount_trash_rate_value: number; // ROUND(COALESCE(descuento_tb, 0), 2)
  total_value: number; // Suma calculada redondeada a 2 decimales
  detail_value: number; // ROUND(COALESCE(SUM(Valor), 0), 2)
  validate: 'OK' | 'DIFERENCIA'; // CASE WHEN ABS(...) < 0.01 THEN 'OK' ELSE 'DIFERENCIA'
  difference: number; // ROUND((title_value + trash_rate_value) - detail_value, 2)
}

export interface DailyCollectorSummarySQLResult {
  date: string; // YYYY-MM-DD
  collector: string; // User_Cobro

  total_collected: number; // Grand total (all value components)
  payment_count: number; // COUNT(Cod_Ingreso)

  title_value: number; // SUM(Valor_Titulo)
  third_party_value: number; // SUM(ValorTerceros)
  surcharge_value: number; // SUM(Recargo)
  trash_rate_value: number; // SUM(tasa_basura)
  discount_trash_rate_value: number; // SUM(descuento) descuento de tasa de basura
  detail_value: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface DailyPaymentMethodReportSQLResult {
  date: string; // YYYY-MM-DD
  payment_method: string; // FormaDePago
  status: string; // Estado_Ingreso

  total: number; // Grand total (all value components)
  record_count: number; // COUNT(Cod_Ingreso)

  title_value: number; // SUM(Valor_Titulo)
  third_party_value: number; // SUM(ValorTerceros)
  surcharge_value: number; // SUM(Recargo)
  trash_rate_value: number; // SUM(tasa_basura)
  discount_trash_rate_value: number; // SUM(descuento) descuento de tasa de basura
  detail_value: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}

export interface FullBreakdownReportSQLResult {
  date: string; // YYYY-MM-DD
  collector: string; // User_Cobro
  title_code: string; // Cod_Titulo_Datos
  payment_method: string; // FormaDePago
  status: string; // Estado_Ingreso

  title_value: number; // SUM(Valor_Titulo)
  third_party_value: number; // SUM(ValorTerceros)
  surcharge_value: number; // SUM(Recargo)
  trash_rate_value: number; // SUM(tasa_basura)
  discount_trash_rate_value: number; // SUM(descuento) descuento de tasa de basura
  grand_total: number; // SUM of all four main components
  income_count: number; // COUNT(DISTINCT Cod_Ingreso)
  detail_value: number; // SUM(Valor) from Valor table
  validate: string; // 'OK' | 'DIFERENCIA'
  difference: number; // title_value - detail_value
}
