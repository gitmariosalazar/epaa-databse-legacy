import { TankConnectionDetailModel } from '../../domain/schemas/model/tank-connection-detail.model';
import { TankConnectionDetailSqlRow } from '../interfaces/sql/tank-connection-detail.sql.interface';
import {
  parseNullableIsoDate,
  parseNullableNumber,
  parseNullableString,
  parseRequiredNumber,
  parseTrimmedString,
} from './sql-value-parser';

export class TankConnectionDetailSqlAdapter {
  public static toModel(
    row: TankConnectionDetailSqlRow,
  ): TankConnectionDetailModel {
    return new TankConnectionDetailModel({
      handle: parseNullableString(row.handle),
      sectorName: parseNullableString(row.nombre_sector),
      connectionId: parseTrimmedString(row.acometida_id),
      ownerIdCard: parseNullableString(row.cedula_titular),
      ownerName: parseNullableString(row.titular),
      lastPreviousReading: parseNullableNumber(row.ultima_lectura_anterior),
      lastCurrentReading: parseNullableNumber(row.ultima_lectura_actual),
      lastConsumptionM3: parseRequiredNumber(row.ultimo_consumo_m3),
      lastNovelty: parseNullableString(row.ultima_novedad),
      monthlyAverageM3: parseRequiredNumber(row.promedio_mensual_m3),
      deviationVsAverageM3: parseRequiredNumber(row.desviacion_vs_promedio_m3),
      accumulatedConsumptionM3: parseRequiredNumber(row.consumo_acumulado_m3),
      monthsRead: parseRequiredNumber(row.meses_leidos),
      noveltiesCount: parseRequiredNumber(row.cant_novedades),
      overdueBillsCount: parseRequiredNumber(row.facturas_en_mora),
      oldestOverdueInvoiceDate: parseNullableIsoDate(
        row.fecha_factura_mas_antigua,
      ),
      overdueWaterCapitalDebt: parseRequiredNumber(row.deuda_agua_capital),
      overdueSurchargesAndInterestDebt: parseRequiredNumber(
        row.deuda_recargos_intereses,
      ),
      totalOverdueDebt: parseRequiredNumber(row.deuda_total_mora),
    });
  }

  public static toModelList(
    rows: ReadonlyArray<TankConnectionDetailSqlRow>,
  ): TankConnectionDetailModel[] {
    return rows.map((row) => TankConnectionDetailSqlAdapter.toModel(row));
  }
}
