import {
  SqlDateValue,
  SqlNumericValue,
  SqlStringValue,
} from '../interfaces/sql/tank-monthly-summary.sql.interface';

function toSafeText(value: string | number | bigint | Buffer): string {
  if (Buffer.isBuffer(value)) {
    return value.toString('utf8');
  }
  return String(value);
}

export function parseRequiredNumber(
  value: SqlNumericValue,
  fallback = 0,
): number {
  if (value === null || value === undefined) {
    return fallback;
  }
  if (typeof value === 'number') {
    return Number.isNaN(value) ? fallback : value;
  }
  if (typeof value === 'bigint') {
    return Number(value);
  }
  const trimmed = toSafeText(value).trim();
  if (trimmed === '') {
    return fallback;
  }
  const parsed = Number.parseFloat(trimmed);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function parseNullableNumber(value: SqlNumericValue): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isNaN(value) ? null : value;
  }
  if (typeof value === 'bigint') {
    return Number(value);
  }
  const trimmed = toSafeText(value).trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number.parseFloat(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

export function parseTrimmedString(
  value: SqlStringValue,
  fallback = '',
): string {
  if (value === null || value === undefined) {
    return fallback;
  }
  return toSafeText(value).trim();
}

export function parseNullableString(value: SqlStringValue): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = toSafeText(value).trim();
  return trimmed === '' ? null : trimmed;
}

export function parseNullableIsoDate(value: SqlDateValue): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  const trimmed = toSafeText(value).trim();
  return trimmed === '' ? null : trimmed;
}
