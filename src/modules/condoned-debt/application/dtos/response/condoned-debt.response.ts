export interface CondonedDebtKpiSummaryResponse {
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

export interface CondonedDebtAccountResponse {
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

export interface PaginatedCondonedDebtAccountsResponse {
  readonly items: CondonedDebtAccountResponse[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
  readonly page: number;
  readonly totalPages: number;
}

export interface CondonedDebtInvoiceResponse {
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

export interface CondonedDebtYearlyBreakdownResponse {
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

export interface CondonedDebtAgingBucketResponse {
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
