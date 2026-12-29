export class TankMonthlySummaryResponse {
  public readonly consumptionMonth!: string;
  public readonly connectionsRead!: number;
  public readonly totalConsumptionM3!: number;
  public readonly averageConsumptionM3!: number;
  public readonly maxConsumptionM3!: number;
  public readonly zeroConsumptionReadings!: number;
  public readonly totalBilledWater!: number;
  public readonly totalBilledThirdParties!: number;
  public readonly surchargesGenerated!: number;
  public readonly totalBilledInterest!: number;
  public readonly totalBilledMonth!: number;
  public readonly collectedAmountMonth!: number;
  public readonly paidBills!: number;
  public readonly overduePendingBills!: number;
  public readonly overdueBalanceMonth!: number;
}
