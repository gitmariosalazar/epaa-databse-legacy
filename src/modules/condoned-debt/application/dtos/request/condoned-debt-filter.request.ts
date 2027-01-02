export interface CondonedDebtFilterRequest {
  readonly startDate?: string;
  readonly endDate?: string;
  readonly cadastralKey?: string;
  readonly clientId?: string;
  readonly search?: string;
  readonly minMonths?: number | string;
  readonly maxMonths?: number | string;
}

export interface CondonedDebtAccountsRequest extends CondonedDebtFilterRequest {
  readonly limit?: number | string;
  readonly offset?: number | string;
  readonly page?: number | string;
  readonly sortBy?: string;
  readonly sortOrder?: string;
}
