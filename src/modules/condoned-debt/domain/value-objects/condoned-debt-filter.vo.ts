import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';

export const DEFAULT_CONDONED_START_DATE = '2013-01-05';
export const DEFAULT_CONDONED_END_DATE = '2018-03-30';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const COMPACT_DATE_PATTERN = /^\d{8}$/;
const SAFE_IDENTIFIER_PATTERN = /^[A-Za-z0-9\-_. ]+$/;
const MAX_IDENTIFIER_LENGTH = 50;

export interface CondonedDebtFilterInput {
  readonly startDate?: string;
  readonly endDate?: string;
  readonly cadastralKey?: string;
  readonly clientId?: string;
  readonly search?: string;
  readonly minMonths?: number | string;
  readonly maxMonths?: number | string;
}

export class CondonedDebtFilter {
  private constructor(
    public readonly startDate: string,
    public readonly endDate: string,
    public readonly cadastralKey: string | null,
    public readonly clientId: string | null,
    public readonly search: string | null,
    public readonly minMonths: number | null,
    public readonly maxMonths: number | null,
  ) {}

  public static create(
    input: CondonedDebtFilterInput = {},
  ): CondonedDebtFilter {
    const startDate = CondonedDebtFilter.parseDate(
      input.startDate,
      DEFAULT_CONDONED_START_DATE,
      'startDate',
    );
    const endDate = CondonedDebtFilter.parseDate(
      input.endDate,
      DEFAULT_CONDONED_END_DATE,
      'endDate',
    );

    if (startDate >= endDate) {
      throw new ValidationDomainException(
        'The "startDate" parameter must be strictly earlier than "endDate".',
      );
    }

    const cadastralKey = CondonedDebtFilter.parseOptionalIdentifier(
      input.cadastralKey,
      'cadastralKey',
    );
    const clientId = CondonedDebtFilter.parseOptionalIdentifier(
      input.clientId,
      'clientId',
    );
    const search = CondonedDebtFilter.parseOptionalIdentifier(
      input.search,
      'search',
    );
    const minMonths = CondonedDebtFilter.parseOptionalPositiveInteger(
      input.minMonths,
      'minMonths',
    );
    const maxMonths = CondonedDebtFilter.parseOptionalPositiveInteger(
      input.maxMonths,
      'maxMonths',
    );

    if (minMonths !== null && maxMonths !== null && minMonths > maxMonths) {
      throw new ValidationDomainException(
        'The "minMonths" parameter cannot be greater than "maxMonths".',
      );
    }

    return new CondonedDebtFilter(
      startDate,
      endDate,
      cadastralKey,
      clientId,
      search,
      minMonths,
      maxMonths,
    );
  }

  public get startDateCompact(): string {
    return this.startDate.replace(/-/g, '');
  }

  public get endDateCompact(): string {
    return this.endDate.replace(/-/g, '');
  }

  private static parseDate(
    rawValue: string | undefined,
    fallback: string,
    fieldName: string,
  ): string {
    if (rawValue === undefined || rawValue === null || rawValue.trim() === '') {
      return fallback;
    }

    const trimmed = rawValue.trim();
    let normalized = trimmed;

    if (COMPACT_DATE_PATTERN.test(trimmed)) {
      normalized = `${trimmed.slice(0, 4)}-${trimmed.slice(4, 6)}-${trimmed.slice(6, 8)}`;
    } else if (!ISO_DATE_PATTERN.test(trimmed)) {
      throw new ValidationDomainException(
        `The "${fieldName}" parameter must follow YYYY-MM-DD or YYYYMMDD format.`,
      );
    }

    const [yearText, monthText, dayText] = normalized.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const candidate = new Date(Date.UTC(year, month - 1, day));

    if (
      Number.isNaN(candidate.getTime()) ||
      candidate.getUTCFullYear() !== year ||
      candidate.getUTCMonth() !== month - 1 ||
      candidate.getUTCDate() !== day
    ) {
      throw new ValidationDomainException(
        `The "${fieldName}" parameter is not a valid calendar date.`,
      );
    }

    return normalized;
  }

  private static parseOptionalIdentifier(
    rawValue: string | undefined,
    fieldName: string,
  ): string | null {
    if (rawValue === undefined || rawValue === null) {
      return null;
    }

    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return null;
    }

    if (trimmed.length > MAX_IDENTIFIER_LENGTH) {
      throw new ValidationDomainException(
        `The "${fieldName}" parameter cannot exceed ${MAX_IDENTIFIER_LENGTH} characters.`,
      );
    }

    if (!SAFE_IDENTIFIER_PATTERN.test(trimmed)) {
      throw new ValidationDomainException(
        `The "${fieldName}" parameter contains invalid characters.`,
      );
    }

    return trimmed;
  }

  private static parseOptionalPositiveInteger(
    rawValue: number | string | undefined,
    fieldName: string,
  ): number | null {
    if (
      rawValue === undefined ||
      rawValue === null ||
      String(rawValue).trim() === ''
    ) {
      return null;
    }

    const parsed =
      typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new ValidationDomainException(
        `The "${fieldName}" parameter must be an integer greater than or equal to 1.`,
      );
    }

    return parsed;
  }
}
