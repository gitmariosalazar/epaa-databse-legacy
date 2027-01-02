export interface CondonedDebtYearlyBreakdownProps {
  readonly year: number;
  readonly totalClients: number;
  readonly totalCadastralKeys: number;
  readonly totalOverdueBills: number;
  readonly totalEpaaValue: number;
  readonly totalThirdPartyValue: number;
  readonly totalOldImprovementsInterest: number;
  readonly totalSurcharge: number;
  readonly totalOldSurcharge: number;
  readonly totalDebtAmount: number;
  readonly oldestEmissionDate: string | null;
  readonly newestEmissionDate: string | null;
}

export class CondonedDebtYearlyBreakdownModel {
  public readonly year: number;
  public readonly totalClients: number;
  public readonly totalCadastralKeys: number;
  public readonly totalOverdueBills: number;
  public readonly totalEpaaValue: number;
  public readonly totalThirdPartyValue: number;
  public readonly totalOldImprovementsInterest: number;
  public readonly totalSurcharge: number;
  public readonly totalOldSurcharge: number;
  public readonly totalDebtAmount: number;
  public readonly oldestEmissionDate: string | null;
  public readonly newestEmissionDate: string | null;

  constructor(props: CondonedDebtYearlyBreakdownProps) {
    this.year = props.year;
    this.totalClients = props.totalClients;
    this.totalCadastralKeys = props.totalCadastralKeys;
    this.totalOverdueBills = props.totalOverdueBills;
    this.totalEpaaValue = props.totalEpaaValue;
    this.totalThirdPartyValue = props.totalThirdPartyValue;
    this.totalOldImprovementsInterest = props.totalOldImprovementsInterest;
    this.totalSurcharge = props.totalSurcharge;
    this.totalOldSurcharge = props.totalOldSurcharge;
    this.totalDebtAmount = props.totalDebtAmount;
    this.oldestEmissionDate = props.oldestEmissionDate;
    this.newestEmissionDate = props.newestEmissionDate;
  }
}
