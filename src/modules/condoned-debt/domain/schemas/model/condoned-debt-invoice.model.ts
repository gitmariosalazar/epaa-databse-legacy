export interface CondonedDebtInvoiceProps {
  readonly incomeCode: number;
  readonly cadastralKey: string;
  readonly clientId: string;
  readonly name: string | null;
  readonly address: string | null;
  readonly titleCode: string | null;
  readonly emissionDate: string | null;
  readonly dueDate: string | null;
  readonly emissionUser: string | null;
  readonly condonedFlag: string | null;
  readonly epaaValue: number;
  readonly thirdPartyValue: number;
  readonly oldImprovementsInterest: number;
  readonly surcharge: number;
  readonly oldSurcharge: number;
  readonly totalDebtAmount: number;
  readonly daysSinceDue: number;
  readonly daysSinceEmission: number;
}

export class CondonedDebtInvoiceModel {
  public readonly incomeCode: number;
  public readonly cadastralKey: string;
  public readonly clientId: string;
  public readonly name: string | null;
  public readonly address: string | null;
  public readonly titleCode: string | null;
  public readonly emissionDate: string | null;
  public readonly dueDate: string | null;
  public readonly emissionUser: string | null;
  public readonly condonedFlag: string | null;
  public readonly epaaValue: number;
  public readonly thirdPartyValue: number;
  public readonly oldImprovementsInterest: number;
  public readonly surcharge: number;
  public readonly oldSurcharge: number;
  public readonly totalDebtAmount: number;
  public readonly daysSinceDue: number;
  public readonly daysSinceEmission: number;

  constructor(props: CondonedDebtInvoiceProps) {
    this.incomeCode = props.incomeCode;
    this.cadastralKey = props.cadastralKey;
    this.clientId = props.clientId;
    this.name = props.name;
    this.address = props.address;
    this.titleCode = props.titleCode;
    this.emissionDate = props.emissionDate;
    this.dueDate = props.dueDate;
    this.emissionUser = props.emissionUser;
    this.condonedFlag = props.condonedFlag;
    this.epaaValue = props.epaaValue;
    this.thirdPartyValue = props.thirdPartyValue;
    this.oldImprovementsInterest = props.oldImprovementsInterest;
    this.surcharge = props.surcharge;
    this.oldSurcharge = props.oldSurcharge;
    this.totalDebtAmount = props.totalDebtAmount;
    this.daysSinceDue = props.daysSinceDue;
    this.daysSinceEmission = props.daysSinceEmission;
  }
}
