import {
  SqlDateValue,
  SqlNumericValue,
  SqlStringValue,
} from '../interfaces/sql/tank-monthly-summary.sql.interface';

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
  const trimmed = value.trim();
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
  const trimmed = value.trim();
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
  return value.trim();
}

export function parseNullableString(value: SqlStringValue): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export function parseNullableIsoDate(value: SqlDateValue): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
