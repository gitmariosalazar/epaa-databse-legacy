export interface TankConnectionDetailProps {
  readonly handle: string | null;
  readonly sectorName: string | null;
  readonly connectionId: string;
  readonly ownerIdCard: string | null;
  readonly ownerName: string | null;
  readonly lastPreviousReading: number | null;
  readonly lastCurrentReading: number | null;
  readonly lastConsumptionM3: number;
  readonly lastNovelty: string | null;
  readonly monthlyAverageM3: number;
  readonly deviationVsAverageM3: number;
  readonly accumulatedConsumptionM3: number;
  readonly monthsRead: number;
  readonly noveltiesCount: number;
  readonly overdueBillsCount: number;
  readonly oldestOverdueInvoiceDate: string | null;
  readonly overdueWaterCapitalDebt: number;
  readonly overdueSurchargesAndInterestDebt: number;
  readonly totalOverdueDebt: number;
}

export class TankConnectionDetailModel {
  public readonly handle: string | null;
  public readonly sectorName: string | null;
  public readonly connectionId: string;
  public readonly ownerIdCard: string | null;
  public readonly ownerName: string | null;
  public readonly lastPreviousReading: number | null;
  public readonly lastCurrentReading: number | null;
  public readonly lastConsumptionM3: number;
  public readonly lastNovelty: string | null;
  public readonly monthlyAverageM3: number;
  public readonly deviationVsAverageM3: number;
  public readonly accumulatedConsumptionM3: number;
  public readonly monthsRead: number;
  public readonly noveltiesCount: number;
  public readonly overdueBillsCount: number;
  public readonly oldestOverdueInvoiceDate: string | null;
  public readonly overdueWaterCapitalDebt: number;
  public readonly overdueSurchargesAndInterestDebt: number;
  public readonly totalOverdueDebt: number;

  constructor(props: TankConnectionDetailProps) {
    this.handle = props.handle;
    this.sectorName = props.sectorName;
    this.connectionId = props.connectionId;
    this.ownerIdCard = props.ownerIdCard;
    this.ownerName = props.ownerName;
    this.lastPreviousReading = props.lastPreviousReading;
    this.lastCurrentReading = props.lastCurrentReading;
    this.lastConsumptionM3 = props.lastConsumptionM3;
    this.lastNovelty = props.lastNovelty;
    this.monthlyAverageM3 = props.monthlyAverageM3;
    this.deviationVsAverageM3 = props.deviationVsAverageM3;
    this.accumulatedConsumptionM3 = props.accumulatedConsumptionM3;
    this.monthsRead = props.monthsRead;
    this.noveltiesCount = props.noveltiesCount;
    this.overdueBillsCount = props.overdueBillsCount;
    this.oldestOverdueInvoiceDate = props.oldestOverdueInvoiceDate;
    this.overdueWaterCapitalDebt = props.overdueWaterCapitalDebt;
    this.overdueSurchargesAndInterestDebt =
      props.overdueSurchargesAndInterestDebt;
    this.totalOverdueDebt = props.totalOverdueDebt;
  }
}
