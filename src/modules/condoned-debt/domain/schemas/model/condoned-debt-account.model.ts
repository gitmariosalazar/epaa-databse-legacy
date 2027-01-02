export interface CondonedDebtAccountProps {
  readonly cadastralKey: string;
  readonly clientId: string;
  readonly name: string | null;
  readonly monthsPastDue: number;
  readonly totalEpaaValue: number;
  readonly totalThirdPartyValue: number;
  readonly totalOldImprovementsInterest: number;
  readonly totalSurcharge: number;
  readonly totalOldSurcharge: number;
  readonly totalDebtAmount: number;
  readonly oldestEmissionDate: string | null;
  readonly newestEmissionDate: string | null;
  readonly oldestDueDate: string | null;
  readonly newestDueDate: string | null;
  readonly daysSinceDue: number;
  readonly daysSinceEmission: number;
}

export class CondonedDebtAccountModel {
  public readonly cadastralKey: string;
  public readonly clientId: string;
  public readonly name: string | null;
  public readonly monthsPastDue: number;
  public readonly totalEpaaValue: number;
  public readonly totalThirdPartyValue: number;
  public readonly totalOldImprovementsInterest: number;
  public readonly totalSurcharge: number;
  public readonly totalOldSurcharge: number;
  public readonly totalDebtAmount: number;
  public readonly oldestEmissionDate: string | null;
  public readonly newestEmissionDate: string | null;
  public readonly oldestDueDate: string | null;
  public readonly newestDueDate: string | null;
  public readonly daysSinceDue: number;
  public readonly daysSinceEmission: number;

  constructor(props: CondonedDebtAccountProps) {
    this.cadastralKey = props.cadastralKey;
    this.clientId = props.clientId;
    this.name = props.name;
    this.monthsPastDue = props.monthsPastDue;
    this.totalEpaaValue = props.totalEpaaValue;
    this.totalThirdPartyValue = props.totalThirdPartyValue;
    this.totalOldImprovementsInterest = props.totalOldImprovementsInterest;
    this.totalSurcharge = props.totalSurcharge;
    this.totalOldSurcharge = props.totalOldSurcharge;
    this.totalDebtAmount = props.totalDebtAmount;
    this.oldestEmissionDate = props.oldestEmissionDate;
    this.newestEmissionDate = props.newestEmissionDate;
    this.oldestDueDate = props.oldestDueDate;
    this.newestDueDate = props.newestDueDate;
    this.daysSinceDue = props.daysSinceDue;
    this.daysSinceEmission = props.daysSinceEmission;
  }
}

export interface PaginatedCondonedDebtAccountsModel {
  readonly items: ReadonlyArray<CondonedDebtAccountModel>;
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
  readonly page: number;
  readonly totalPages: number;
}
