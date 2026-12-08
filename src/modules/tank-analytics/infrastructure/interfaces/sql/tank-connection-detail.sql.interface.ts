import {
  SqlDateValue,
  SqlNumericValue,
  SqlStringValue,
} from './tank-monthly-summary.sql.interface';

export interface TankConnectionDetailSqlRow {
  readonly handle: SqlStringValue;
  readonly nombre_sector: SqlStringValue;
  readonly acometida_id: SqlStringValue;
  readonly cedula_titular: SqlStringValue;
  readonly titular: SqlStringValue;
  readonly ultima_lectura_anterior: SqlNumericValue;
  readonly ultima_lectura_actual: SqlNumericValue;
  readonly ultimo_consumo_m3: SqlNumericValue;
  readonly ultima_novedad: SqlStringValue;
  readonly promedio_mensual_m3: SqlNumericValue;
  readonly desviacion_vs_promedio_m3: SqlNumericValue;
  readonly consumo_acumulado_m3: SqlNumericValue;
  readonly meses_leidos: SqlNumericValue;
  readonly cant_novedades: SqlNumericValue;
  readonly facturas_en_mora: SqlNumericValue;
  readonly fecha_factura_mas_antigua: SqlDateValue;
  readonly deuda_agua_capital: SqlNumericValue;
  readonly deuda_recargos_intereses: SqlNumericValue;
  readonly deuda_total_mora: SqlNumericValue;
}
