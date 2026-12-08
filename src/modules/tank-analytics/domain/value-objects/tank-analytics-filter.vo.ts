import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';

export interface TankAnalyticsFilterInput {
  readonly year: number | string;
  readonly tankCode: string;
  readonly excludeDecember?: boolean | string;
}

const MIN_VALID_YEAR = 1990;
const MAX_VALID_YEAR = 2100;
const MAX_TANK_CODE_LENGTH = 60;
const SAFE_TANK_CODE_PATTERN = /^[A-Za-z0-9_\-. ]+$/;

export class TankAnalyticsFilter {
  private constructor(
    public readonly year: number,
    public readonly tankCode: string,
    public readonly excludeDecember: boolean,
  ) {}

  public static create(input: TankAnalyticsFilterInput): TankAnalyticsFilter {
    const parsedYear = TankAnalyticsFilter.parseYear(input.year);
    const parsedTankCode = TankAnalyticsFilter.parseTankCode(input.tankCode);
    const parsedExcludeDecember = TankAnalyticsFilter.parseExcludeDecember(
      input.excludeDecember,
    );

    return new TankAnalyticsFilter(
      parsedYear,
      parsedTankCode,
      parsedExcludeDecember,
    );
  }

  private static parseYear(rawYear: number | string): number {
    if (
      rawYear === undefined ||
      rawYear === null ||
      String(rawYear).trim() === ''
    ) {
      throw new ValidationDomainException(
        'El parámetro "year" (año) es obligatorio.',
      );
    }

    const numericYear =
      typeof rawYear === 'number' ? rawYear : Number(String(rawYear).trim());

    if (
      !Number.isInteger(numericYear) ||
      numericYear < MIN_VALID_YEAR ||
      numericYear > MAX_VALID_YEAR
    ) {
      throw new ValidationDomainException(
        `El parámetro "year" debe ser un número entero entre ${MIN_VALID_YEAR} y ${MAX_VALID_YEAR}.`,
      );
    }

    return numericYear;
  }

  private static parseTankCode(rawTankCode: string): string {
    if (typeof rawTankCode !== 'string' || rawTankCode.trim() === '') {
      throw new ValidationDomainException(
        'El parámetro "tankCode" (código del tanque) es obligatorio.',
      );
    }

    const normalizedCode = rawTankCode.trim();

    if (normalizedCode.length > MAX_TANK_CODE_LENGTH) {
      throw new ValidationDomainException(
        `El parámetro "tankCode" no puede exceder ${MAX_TANK_CODE_LENGTH} caracteres.`,
      );
    }

    if (!SAFE_TANK_CODE_PATTERN.test(normalizedCode)) {
      throw new ValidationDomainException(
        'El parámetro "tankCode" contiene caracteres no permitidos.',
      );
    }

    return normalizedCode;
  }

  private static parseExcludeDecember(
    rawValue: boolean | string | undefined,
  ): boolean {
    if (rawValue === undefined) {
      return true;
    }

    if (typeof rawValue === 'boolean') {
      return rawValue;
    }

    const normalized = rawValue.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0') {
      return false;
    }

    throw new ValidationDomainException(
      'El parámetro "excludeDecember" debe ser un booleano válido (true o false).',
    );
  }
}
