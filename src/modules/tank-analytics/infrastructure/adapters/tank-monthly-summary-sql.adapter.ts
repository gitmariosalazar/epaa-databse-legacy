import { TankMonthlySummaryModel } from '../../domain/schemas/model/tank-monthly-summary.model';
import { TankMonthlySummarySqlRow } from '../interfaces/sql/tank-monthly-summary.sql.interface';
import { parseRequiredNumber, parseTrimmedString } from './sql-value-parser';

export class TankMonthlySummarySqlAdapter {
  public static toModel(
    row: TankMonthlySummarySqlRow,
  ): TankMonthlySummaryModel {
    return new TankMonthlySummaryModel({
      consumptionMonth: parseTrimmedString(row.mes_consumo),
      connectionsRead: parseRequiredNumber(row.acometidas_leidas),
      totalConsumptionM3: parseRequiredNumber(row.consumo_total_m3),
      averageConsumptionM3: parseRequiredNumber(row.consumo_promedio_m3),
      maxConsumptionM3: parseRequiredNumber(row.consumo_maximo_m3),
      zeroConsumptionReadings: parseRequiredNumber(row.lecturas_consumo_cero),
      totalBilledWater: parseRequiredNumber(row.total_facturado_agua),
      totalBilledThirdParties: parseRequiredNumber(
        row.total_facturado_terceros,
      ),
      surchargesGenerated: parseRequiredNumber(row.recargos_generados),
      totalBilledInterest: parseRequiredNumber(row.total_facturado_intereses),
      totalBilledMonth: parseRequiredNumber(row.total_facturado_mes),
      collectedAmountMonth: parseRequiredNumber(row.monto_recaudado_mes),
      paidBills: parseRequiredNumber(row.facturas_pagadas),
      overduePendingBills: parseRequiredNumber(row.facturas_pendientes_mora),
      overdueBalanceMonth: parseRequiredNumber(row.saldo_mora_mes),
    });
  }

  public static toModelList(
    rows: ReadonlyArray<TankMonthlySummarySqlRow>,
  ): TankMonthlySummaryModel[] {
    return rows.map((row) => TankMonthlySummarySqlAdapter.toModel(row));
  }
}
