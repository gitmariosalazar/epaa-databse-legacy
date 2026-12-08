export type SqlNumericValue =
  | string
  | number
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
export type SqlDateValue = string | Date | number | Buffer | null | undefined;

export interface TankMonthlySummarySqlRow {
  readonly mes_consumo: SqlStringValue;
  readonly acometidas_leidas: SqlNumericValue;
  readonly consumo_total_m3: SqlNumericValue;
  readonly consumo_promedio_m3: SqlNumericValue;
  readonly consumo_maximo_m3: SqlNumericValue;
  readonly lecturas_consumo_cero: SqlNumericValue;
  readonly total_facturado_agua: SqlNumericValue;
  readonly total_facturado_terceros: SqlNumericValue;
  readonly recargos_generados: SqlNumericValue;
  readonly total_facturado_intereses: SqlNumericValue;
  readonly total_facturado_mes: SqlNumericValue;
  readonly monto_recaudado_mes: SqlNumericValue;
  readonly facturas_pagadas: SqlNumericValue;
  readonly facturas_pendientes_mora: SqlNumericValue;
  readonly saldo_mora_mes: SqlNumericValue;
}
