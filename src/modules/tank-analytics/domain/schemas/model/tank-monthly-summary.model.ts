export interface TankMonthlySummaryProps {
  readonly consumptionMonth: string;
  readonly connectionsRead: number;
  readonly totalConsumptionM3: number;
  readonly averageConsumptionM3: number;
  readonly maxConsumptionM3: number;
  readonly zeroConsumptionReadings: number;
  readonly totalBilledWater: number;
  readonly totalBilledThirdParties: number;
  readonly surchargesGenerated: number;
  readonly totalBilledInterest: number;
  readonly totalBilledMonth: number;
  readonly collectedAmountMonth: number;
  readonly paidBills: number;
  readonly overduePendingBills: number;
  readonly overdueBalanceMonth: number;
}

export class TankMonthlySummaryModel {
  public readonly consumptionMonth: string;
  public readonly connectionsRead: number;
  public readonly totalConsumptionM3: number;
  public readonly averageConsumptionM3: number;
  public readonly maxConsumptionM3: number;
  public readonly zeroConsumptionReadings: number;
  public readonly totalBilledWater: number;
  public readonly totalBilledThirdParties: number;
  public readonly surchargesGenerated: number;
  public readonly totalBilledInterest: number;
  public readonly totalBilledMonth: number;
  public readonly collectedAmountMonth: number;
  public readonly paidBills: number;
  public readonly overduePendingBills: number;
  public readonly overdueBalanceMonth: number;

  constructor(props: TankMonthlySummaryProps) {
    this.consumptionMonth = props.consumptionMonth;
    this.connectionsRead = props.connectionsRead;
    this.totalConsumptionM3 = props.totalConsumptionM3;
    this.averageConsumptionM3 = props.averageConsumptionM3;
    this.maxConsumptionM3 = props.maxConsumptionM3;
    this.zeroConsumptionReadings = props.zeroConsumptionReadings;
    this.totalBilledWater = props.totalBilledWater;
    this.totalBilledThirdParties = props.totalBilledThirdParties;
    this.surchargesGenerated = props.surchargesGenerated;
    this.totalBilledInterest = props.totalBilledInterest;
    this.totalBilledMonth = props.totalBilledMonth;
    this.collectedAmountMonth = props.collectedAmountMonth;
    this.paidBills = props.paidBills;
    this.overduePendingBills = props.overduePendingBills;
    this.overdueBalanceMonth = props.overdueBalanceMonth;
  }
}
