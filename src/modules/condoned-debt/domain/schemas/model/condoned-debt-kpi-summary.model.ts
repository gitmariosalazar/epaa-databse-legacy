export interface CondonedDebtKpiSummaryProps {
  readonly totalClients: number;
  readonly totalCadastralKeys: number;
  readonly totalAccounts: number;
  readonly totalOverdueBills: number;
  readonly totalEpaaValue: number;
  readonly totalThirdPartyValue: number;
  readonly totalOldImprovementsInterest: number;
  readonly totalSurcharge: number;
  readonly totalOldSurcharge: number;
  readonly totalDebtAmount: number;
  readonly averageMonthsPastDue: number;
  readonly minMonthsPastDue: number;
  readonly maxMonthsPastDue: number;
  readonly averageDebtPerAccount: number;
  readonly maxDebtPerAccount: number;
  readonly accountsWithSingleMonth: number;
  readonly accountsOver6Months: number;
  readonly accountsOver12Months: number;
  readonly accountsOver24Months: number;
  readonly oldestEmissionDate: string | null;
  readonly newestEmissionDate: string | null;
  readonly oldestDueDate: string | null;
  readonly newestDueDate: string | null;
  readonly maxDaysSinceDue: number;
  readonly maxDaysSinceEmission: number;
}

export class CondonedDebtKpiSummaryModel {
  public readonly totalClients: number;
  public readonly totalCadastralKeys: number;
  public readonly totalAccounts: number;
  public readonly totalOverdueBills: number;
  public readonly totalEpaaValue: number;
  public readonly totalThirdPartyValue: number;
  public readonly totalOldImprovementsInterest: number;
  public readonly totalSurcharge: number;
  public readonly totalOldSurcharge: number;
  public readonly totalDebtAmount: number;
  public readonly averageMonthsPastDue: number;
  public readonly minMonthsPastDue: number;
  public readonly maxMonthsPastDue: number;
  public readonly averageDebtPerAccount: number;
  public readonly maxDebtPerAccount: number;
  public readonly accountsWithSingleMonth: number;
  public readonly accountsOver6Months: number;
  public readonly accountsOver12Months: number;
  public readonly accountsOver24Months: number;
  public readonly oldestEmissionDate: string | null;
  public readonly newestEmissionDate: string | null;
  public readonly oldestDueDate: string | null;
  public readonly newestDueDate: string | null;
  public readonly maxDaysSinceDue: number;
  public readonly maxDaysSinceEmission: number;

  constructor(props: CondonedDebtKpiSummaryProps) {
    this.totalClients = props.totalClients;
    this.totalCadastralKeys = props.totalCadastralKeys;
    this.totalAccounts = props.totalAccounts;
    this.totalOverdueBills = props.totalOverdueBills;
    this.totalEpaaValue = props.totalEpaaValue;
    this.totalThirdPartyValue = props.totalThirdPartyValue;
    this.totalOldImprovementsInterest = props.totalOldImprovementsInterest;
    this.totalSurcharge = props.totalSurcharge;
    this.totalOldSurcharge = props.totalOldSurcharge;
    this.totalDebtAmount = props.totalDebtAmount;
    this.averageMonthsPastDue = props.averageMonthsPastDue;
    this.minMonthsPastDue = props.minMonthsPastDue;
    this.maxMonthsPastDue = props.maxMonthsPastDue;
    this.averageDebtPerAccount = props.averageDebtPerAccount;
    this.maxDebtPerAccount = props.maxDebtPerAccount;
    this.accountsWithSingleMonth = props.accountsWithSingleMonth;
    this.accountsOver6Months = props.accountsOver6Months;
    this.accountsOver12Months = props.accountsOver12Months;
    this.accountsOver24Months = props.accountsOver24Months;
    this.oldestEmissionDate = props.oldestEmissionDate;
    this.newestEmissionDate = props.newestEmissionDate;
    this.oldestDueDate = props.oldestDueDate;
    this.newestDueDate = props.newestDueDate;
    this.maxDaysSinceDue = props.maxDaysSinceDue;
    this.maxDaysSinceEmission = props.maxDaysSinceEmission;
  }

  public static createEmpty(): CondonedDebtKpiSummaryModel {
    return new CondonedDebtKpiSummaryModel({
      totalClients: 0,
      totalCadastralKeys: 0,
      totalAccounts: 0,
      totalOverdueBills: 0,
      totalEpaaValue: 0,
      totalThirdPartyValue: 0,
      totalOldImprovementsInterest: 0,
      totalSurcharge: 0,
      totalOldSurcharge: 0,
      totalDebtAmount: 0,
      averageMonthsPastDue: 0,
      minMonthsPastDue: 0,
      maxMonthsPastDue: 0,
      averageDebtPerAccount: 0,
      maxDebtPerAccount: 0,
      accountsWithSingleMonth: 0,
      accountsOver6Months: 0,
      accountsOver12Months: 0,
      accountsOver24Months: 0,
      oldestEmissionDate: null,
      newestEmissionDate: null,
      oldestDueDate: null,
      newestDueDate: null,
      maxDaysSinceDue: 0,
      maxDaysSinceEmission: 0,
    });
  }
}
