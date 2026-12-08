import { TankConnectionDetailModel } from '../../domain/schemas/model/tank-connection-detail.model';
import { TankConnectionDetailResponse } from '../dtos/response/tank-connection-detail.response';

export class TankConnectionDetailMapper {
  public static toResponse(
    model: TankConnectionDetailModel,
  ): TankConnectionDetailResponse {
    return {
      handle: model.handle,
      sectorName: model.sectorName,
      connectionId: model.connectionId,
      ownerIdCard: model.ownerIdCard,
      ownerName: model.ownerName,
      lastPreviousReading: model.lastPreviousReading,
      lastCurrentReading: model.lastCurrentReading,
      lastConsumptionM3: model.lastConsumptionM3,
      lastNovelty: model.lastNovelty,
      monthlyAverageM3: model.monthlyAverageM3,
      deviationVsAverageM3: model.deviationVsAverageM3,
      accumulatedConsumptionM3: model.accumulatedConsumptionM3,
      monthsRead: model.monthsRead,
      noveltiesCount: model.noveltiesCount,
      overdueBillsCount: model.overdueBillsCount,
      oldestOverdueInvoiceDate: model.oldestOverdueInvoiceDate,
      overdueWaterCapitalDebt: model.overdueWaterCapitalDebt,
      overdueSurchargesAndInterestDebt: model.overdueSurchargesAndInterestDebt,
      totalOverdueDebt: model.totalOverdueDebt,
    };
  }

  public static toResponseList(
    models: ReadonlyArray<TankConnectionDetailModel>,
  ): TankConnectionDetailResponse[] {
    return models.map((model) => TankConnectionDetailMapper.toResponse(model));
  }
}
