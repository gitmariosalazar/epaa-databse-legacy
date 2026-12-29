/**
 * SqlLiteralHelper — Sanitización estricta para SQL Server 2000 (ODBC / FreeTDS)
 *
 * En SQL Server 2000 sobre FreeTDS ODBC, los placeholders `?` con valores NULL/DATETIME/BIT
 * presentan incompatibilidades de binding. Este helper centraliza el escape seguro de literales
 * y el formato de fecha ISO básico (`YYYYMMDD HH:mm:ss`) independiente de `DATEFORMAT`.
 */
export class SqlLiteralHelper {
  public static escapeString(value: string): string {
    return value.replace(/'/g, "''");
  }

  public static toVarchar(value: string | null | undefined): string {
    if (value === undefined || value === null) return 'NULL';
    return `'${SqlLiteralHelper.escapeString(String(value))}'`;
  }

  public static toInt(value: number | null | undefined): string {
    if (value === undefined || value === null) return 'NULL';
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 'NULL';
    return String(Math.trunc(parsed));
  }

  public static toNumber(value: number | null | undefined): string {
    if (value === undefined || value === null) return 'NULL';
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 'NULL';
    return String(parsed);
  }

  public static toBit(value: boolean | null | undefined): string {
    if (value === undefined || value === null) return 'NULL';
    return value ? '1' : '0';
  }

  public static toDateTime(value: string | null | undefined): string {
    if (value === undefined || value === null) return 'NULL';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return 'NULL';
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatted =
      `${parsed.getUTCFullYear()}${pad(parsed.getUTCMonth() + 1)}${pad(parsed.getUTCDate())} ` +
      `${pad(parsed.getUTCHours())}:${pad(parsed.getUTCMinutes())}:${pad(parsed.getUTCSeconds())}`;
    return `'${formatted}'`;
  }

  public static isForeignKeyViolation(error: unknown): boolean {
    const raw =
      error instanceof Error
        ? error.message
        : typeof error === 'object' && error !== null
          ? JSON.stringify(error)
          : String(error);
    const upper = raw.toUpperCase();
    return (
      upper.includes('REFERENCE CONSTRAINT') ||
      upper.includes('FOREIGN KEY') ||
      upper.includes('CONFLICTED WITH THE REFERENCE') ||
      upper.includes('ERROR 547')
    );
  }
}

export interface ParameterizedSql {
  readonly sql: string;
  readonly params: ReadonlyArray<unknown>;
}
