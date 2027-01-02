import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import {
  CondonedDebtFilter,
  CondonedDebtFilterInput,
} from './condoned-debt-filter.vo';

export type CondonedDebtAccountSortBy =
  | 'monthsPastDue'
  | 'totalDebtAmount'
  | 'oldestEmissionDate'
  | 'cadastralKey'
  | 'clientId';

export type CondonedDebtSortOrder = 'ASC' | 'DESC';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 500;
const DEFAULT_PAGE = 1;
const VALID_SORT_BY: ReadonlyArray<CondonedDebtAccountSortBy> = [
  'monthsPastDue',
  'totalDebtAmount',
  'oldestEmissionDate',
  'cadastralKey',
  'clientId',
];

export interface CondonedDebtAccountsFilterInput extends CondonedDebtFilterInput {
  readonly limit?: number | string;
  readonly offset?: number | string;
  readonly page?: number | string;
  readonly sortBy?: string;
  readonly sortOrder?: string;
}

export class CondonedDebtAccountsFilter {
  private constructor(
    public readonly baseFilter: CondonedDebtFilter,
    public readonly limit: number,
    public readonly offset: number,
    public readonly page: number,
    public readonly sortBy: CondonedDebtAccountSortBy,
    public readonly sortOrder: CondonedDebtSortOrder,
  ) {}

  public static create(
    input: CondonedDebtAccountsFilterInput = {},
  ): CondonedDebtAccountsFilter {
    const baseFilter = CondonedDebtFilter.create(input);
    const limit = CondonedDebtAccountsFilter.parseLimit(input.limit);
    const { offset, page } = CondonedDebtAccountsFilter.parsePagination(
      input.offset,
      input.page,
      limit,
    );
    const sortBy = CondonedDebtAccountsFilter.parseSortBy(input.sortBy);
    const sortOrder = CondonedDebtAccountsFilter.parseSortOrder(
      input.sortOrder,
    );

    return new CondonedDebtAccountsFilter(
      baseFilter,
      limit,
      offset,
      page,
      sortBy,
      sortOrder,
    );
  }

  private static parseLimit(rawLimit: number | string | undefined): number {
    if (
      rawLimit === undefined ||
      rawLimit === null ||
      String(rawLimit).trim() === ''
    ) {
      return DEFAULT_LIMIT;
    }

    const parsed =
      typeof rawLimit === 'number' ? rawLimit : Number(String(rawLimit).trim());

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_LIMIT) {
      throw new ValidationDomainException(
        `The "limit" parameter must be an integer between 1 and ${MAX_LIMIT}.`,
      );
    }

    return parsed;
  }

  private static parsePagination(
    rawOffset: number | string | undefined,
    rawPage: number | string | undefined,
    limit: number,
  ): { readonly offset: number; readonly page: number } {
    const hasOffset =
      rawOffset !== undefined &&
      rawOffset !== null &&
      String(rawOffset).trim() !== '';

    if (hasOffset) {
      const parsedOffset =
        typeof rawOffset === 'number'
          ? rawOffset
          : Number(String(rawOffset).trim());

      if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
        throw new ValidationDomainException(
          'The "offset" parameter must be an integer greater than or equal to 0.',
        );
      }

      const computedPage = Math.floor(parsedOffset / limit) + 1;
      return { offset: parsedOffset, page: computedPage };
    }

    const hasPage =
      rawPage !== undefined &&
      rawPage !== null &&
      String(rawPage).trim() !== '';

    if (hasPage) {
      const parsedPage =
        typeof rawPage === 'number' ? rawPage : Number(String(rawPage).trim());

      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        throw new ValidationDomainException(
          'The "page" parameter must be an integer greater than or equal to 1.',
        );
      }

      return { offset: (parsedPage - 1) * limit, page: parsedPage };
    }

    return { offset: 0, page: DEFAULT_PAGE };
  }

  private static parseSortBy(
    rawSortBy: string | undefined,
  ): CondonedDebtAccountSortBy {
    if (
      rawSortBy === undefined ||
      rawSortBy === null ||
      rawSortBy.trim() === ''
    ) {
      return 'monthsPastDue';
    }

    const trimmed = rawSortBy.trim() as CondonedDebtAccountSortBy;
    if (!VALID_SORT_BY.includes(trimmed)) {
      throw new ValidationDomainException(
        `The "sortBy" parameter must be one of: ${VALID_SORT_BY.join(', ')}.`,
      );
    }

    return trimmed;
  }

  private static parseSortOrder(
    rawSortOrder: string | undefined,
  ): CondonedDebtSortOrder {
    if (
      rawSortOrder === undefined ||
      rawSortOrder === null ||
      rawSortOrder.trim() === ''
    ) {
      return 'DESC';
    }

    const normalized = rawSortOrder.trim().toUpperCase();
    if (normalized !== 'ASC' && normalized !== 'DESC') {
      throw new ValidationDomainException(
        'The "sortOrder" parameter must be either "ASC" or "DESC".',
      );
    }

    return normalized;
  }
}
