import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

function parsePagination(
  rawLimit?: number | string,
  rawOffset?: number | string,
): { limit: number; offset: number } {
  const limit =
    rawLimit === undefined || rawLimit === null || rawLimit === ''
      ? DEFAULT_LIMIT
      : Number(rawLimit);
  const offset =
    rawOffset === undefined || rawOffset === null || rawOffset === ''
      ? 0
      : Number(rawOffset);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new ValidationDomainException(
      `limit must be an integer between 1 and ${MAX_LIMIT}.`,
    );
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw new ValidationDomainException(
      'offset must be an integer greater than or equal to 0.',
    );
  }

  return { limit, offset };
}

function parseOptionalBoolean(
  raw?: boolean | string | number,
): boolean | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') return raw !== 0;
  const normalized = String(raw).trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  throw new ValidationDomainException(`Invalid boolean filter value: ${raw}`);
}

function parseOptionalInt(
  raw: number | string | undefined,
  fieldName: string,
): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed)) {
    throw new ValidationDomainException(
      `${fieldName} must be a valid integer.`,
    );
  }
  return parsed;
}

function parseOptionalText(raw?: string): string | undefined {
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  return trimmed === '' ? undefined : trimmed;
}

export interface LegacyCitizenFilterInput {
  readonly search?: string;
  readonly canton?: string;
  readonly ciudad?: string;
  readonly bloqueado?: boolean | string | number;
  readonly fallecido?: boolean | string | number;
  readonly limit?: number | string;
  readonly offset?: number | string;
}

export class LegacyCitizenFilter {
  public readonly search?: string;
  public readonly canton?: string;
  public readonly ciudad?: string;
  public readonly bloqueado?: boolean;
  public readonly fallecido?: boolean;
  public readonly limit: number;
  public readonly offset: number;

  private constructor(props: {
    search?: string;
    canton?: string;
    ciudad?: string;
    bloqueado?: boolean;
    fallecido?: boolean;
    limit: number;
    offset: number;
  }) {
    this.search = props.search;
    this.canton = props.canton;
    this.ciudad = props.ciudad;
    this.bloqueado = props.bloqueado;
    this.fallecido = props.fallecido;
    this.limit = props.limit;
    this.offset = props.offset;
  }

  public static create(
    input: LegacyCitizenFilterInput = {},
  ): LegacyCitizenFilter {
    const { limit, offset } = parsePagination(input.limit, input.offset);
    return new LegacyCitizenFilter({
      search: parseOptionalText(input.search),
      canton: parseOptionalText(input.canton),
      ciudad: parseOptionalText(input.ciudad),
      bloqueado: parseOptionalBoolean(input.bloqueado),
      fallecido: parseOptionalBoolean(input.fallecido),
      limit,
      offset,
    });
  }
}

export interface LegacyConnectionFilterInput {
  readonly search?: string;
  readonly cedulaCiudadano?: string;
  readonly sector?: number | string;
  readonly cuenta?: number | string;
  readonly tarifa?: string;
  readonly estado?: number | string;
  readonly limit?: number | string;
  readonly offset?: number | string;
}

export class LegacyConnectionFilter {
  public readonly search?: string;
  public readonly cedulaCiudadano?: string;
  public readonly sector?: number;
  public readonly cuenta?: number;
  public readonly tarifa?: string;
  public readonly estado?: number;
  public readonly limit: number;
  public readonly offset: number;

  private constructor(props: {
    search?: string;
    cedulaCiudadano?: string;
    sector?: number;
    cuenta?: number;
    tarifa?: string;
    estado?: number;
    limit: number;
    offset: number;
  }) {
    this.search = props.search;
    this.cedulaCiudadano = props.cedulaCiudadano;
    this.sector = props.sector;
    this.cuenta = props.cuenta;
    this.tarifa = props.tarifa;
    this.estado = props.estado;
    this.limit = props.limit;
    this.offset = props.offset;
  }

  public static create(
    input: LegacyConnectionFilterInput = {},
  ): LegacyConnectionFilter {
    const { limit, offset } = parsePagination(input.limit, input.offset);
    return new LegacyConnectionFilter({
      search: parseOptionalText(input.search),
      cedulaCiudadano: parseOptionalText(input.cedulaCiudadano),
      sector: parseOptionalInt(input.sector, 'sector'),
      cuenta: parseOptionalInt(input.cuenta, 'cuenta'),
      tarifa: parseOptionalText(input.tarifa),
      estado: parseOptionalInt(input.estado, 'estado'),
      limit,
      offset,
    });
  }
}

function parseOptionalIsoDate(
  raw: string | undefined,
  fieldName: string,
): string | undefined {
  const trimmed = parseOptionalText(raw);
  if (!trimmed) return undefined;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationDomainException(
      `${fieldName} must be a valid ISO date string.`,
    );
  }
  return parsed.toISOString();
}

export interface LegacyIncomeDataFilterInput {
  readonly search?: string;
  readonly codClienteIngreso?: string;
  readonly codTituloDatos?: string;
  readonly claveCatastral?: string;
  readonly estadoIngreso?: string;
  readonly tipoDeIngreso?: string;
  readonly fechaIngresoFrom?: string;
  readonly fechaIngresoTo?: string;
  readonly limit?: number | string;
  readonly offset?: number | string;
}

export class LegacyIncomeDataFilter {
  public readonly search?: string;
  public readonly codClienteIngreso?: string;
  public readonly codTituloDatos?: string;
  public readonly claveCatastral?: string;
  public readonly estadoIngreso?: string;
  public readonly tipoDeIngreso?: string;
  public readonly fechaIngresoFrom?: string;
  public readonly fechaIngresoTo?: string;
  public readonly limit: number;
  public readonly offset: number;

  private constructor(props: {
    search?: string;
    codClienteIngreso?: string;
    codTituloDatos?: string;
    claveCatastral?: string;
    estadoIngreso?: string;
    tipoDeIngreso?: string;
    fechaIngresoFrom?: string;
    fechaIngresoTo?: string;
    limit: number;
    offset: number;
  }) {
    this.search = props.search;
    this.codClienteIngreso = props.codClienteIngreso;
    this.codTituloDatos = props.codTituloDatos;
    this.claveCatastral = props.claveCatastral;
    this.estadoIngreso = props.estadoIngreso;
    this.tipoDeIngreso = props.tipoDeIngreso;
    this.fechaIngresoFrom = props.fechaIngresoFrom;
    this.fechaIngresoTo = props.fechaIngresoTo;
    this.limit = props.limit;
    this.offset = props.offset;
  }

  public static create(
    input: LegacyIncomeDataFilterInput = {},
  ): LegacyIncomeDataFilter {
    const { limit, offset } = parsePagination(input.limit, input.offset);
    return new LegacyIncomeDataFilter({
      search: parseOptionalText(input.search),
      codClienteIngreso: parseOptionalText(input.codClienteIngreso),
      codTituloDatos: parseOptionalText(input.codTituloDatos),
      claveCatastral: parseOptionalText(input.claveCatastral),
      estadoIngreso: parseOptionalText(input.estadoIngreso),
      tipoDeIngreso: parseOptionalText(input.tipoDeIngreso),
      fechaIngresoFrom: parseOptionalIsoDate(
        input.fechaIngresoFrom,
        'fechaIngresoFrom',
      ),
      fechaIngresoTo: parseOptionalIsoDate(
        input.fechaIngresoTo,
        'fechaIngresoTo',
      ),
      limit,
      offset,
    });
  }
}
