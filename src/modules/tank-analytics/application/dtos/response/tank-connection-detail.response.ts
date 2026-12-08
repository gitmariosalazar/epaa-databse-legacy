export class TankConnectionDetailResponse {
  public readonly handle!: string | null;
  public readonly sectorName!: string | null;
  public readonly connectionId!: string;
  public readonly ownerIdCard!: string | null;
  public readonly ownerName!: string | null;
  public readonly lastPreviousReading!: number | null;
  public readonly lastCurrentReading!: number | null;
  public readonly lastConsumptionM3!: number;
  public readonly lastNovelty!: string | null;
  public readonly monthlyAverageM3!: number;
  public readonly deviationVsAverageM3!: number;
  public readonly accumulatedConsumptionM3!: number;
  public readonly monthsRead!: number;
  public readonly noveltiesCount!: number;
  public readonly overdueBillsCount!: number;
  public readonly oldestOverdueInvoiceDate!: string | null;
  public readonly overdueWaterCapitalDebt!: number;
  public readonly overdueSurchargesAndInterestDebt!: number;
  public readonly totalOverdueDebt!: number;
}
