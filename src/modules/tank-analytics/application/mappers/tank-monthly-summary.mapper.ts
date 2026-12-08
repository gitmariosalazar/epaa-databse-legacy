import { TankMonthlySummaryModel } from '../../domain/schemas/model/tank-monthly-summary.model';
import { TankMonthlySummaryResponse } from '../dtos/response/tank-monthly-summary.response';

export class TankMonthlySummaryMapper {
  public static toResponse(
    model: TankMonthlySummaryModel,
  ): TankMonthlySummaryResponse {
    return {
      consumptionMonth: model.consumptionMonth,
      connectionsRead: model.connectionsRead,
      totalConsumptionM3: model.totalConsumptionM3,
      averageConsumptionM3: model.averageConsumptionM3,
      maxConsumptionM3: model.maxConsumptionM3,
      zeroConsumptionReadings: model.zeroConsumptionReadings,
      totalBilledWater: model.totalBilledWater,
      totalBilledThirdParties: model.totalBilledThirdParties,
      surchargesGenerated: model.surchargesGenerated,
      totalBilledInterest: model.totalBilledInterest,
      totalBilledMonth: model.totalBilledMonth,
      collectedAmountMonth: model.collectedAmountMonth,
      paidBills: model.paidBills,
      overduePendingBills: model.overduePendingBills,
      overdueBalanceMonth: model.overdueBalanceMonth,
    };
  }

  public static toResponseList(
    models: ReadonlyArray<TankMonthlySummaryModel>,
  ): TankMonthlySummaryResponse[] {
    return models.map((model) => TankMonthlySummaryMapper.toResponse(model));
  }
}
