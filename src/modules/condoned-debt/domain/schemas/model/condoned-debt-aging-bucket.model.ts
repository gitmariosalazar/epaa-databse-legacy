export interface CondonedDebtAgingBucketProps {
  readonly bucketOrder: number;
  readonly bucketCode: string;
  readonly bucketLabel: string;
  readonly accountsCount: number;
  readonly clientsCount: number;
  readonly totalOverdueBills: number;
  readonly totalEpaaValue: number;
  readonly totalThirdPartyValue: number;
  readonly totalOldImprovementsInterest: number;
  readonly totalSurcharge: number;
  readonly totalDebtAmount: number;
  readonly averageDebtPerAccount: number;
}

export class CondonedDebtAgingBucketModel {
  public readonly bucketOrder: number;
  public readonly bucketCode: string;
  public readonly bucketLabel: string;
  public readonly accountsCount: number;
  public readonly clientsCount: number;
  public readonly totalOverdueBills: number;
  public readonly totalEpaaValue: number;
  public readonly totalThirdPartyValue: number;
  public readonly totalOldImprovementsInterest: number;
  public readonly totalSurcharge: number;
  public readonly totalDebtAmount: number;
  public readonly averageDebtPerAccount: number;

  constructor(props: CondonedDebtAgingBucketProps) {
    this.bucketOrder = props.bucketOrder;
    this.bucketCode = props.bucketCode;
    this.bucketLabel = props.bucketLabel;
    this.accountsCount = props.accountsCount;
    this.clientsCount = props.clientsCount;
    this.totalOverdueBills = props.totalOverdueBills;
    this.totalEpaaValue = props.totalEpaaValue;
    this.totalThirdPartyValue = props.totalThirdPartyValue;
    this.totalOldImprovementsInterest = props.totalOldImprovementsInterest;
    this.totalSurcharge = props.totalSurcharge;
    this.totalDebtAmount = props.totalDebtAmount;
    this.averageDebtPerAccount = props.averageDebtPerAccount;
  }
}
