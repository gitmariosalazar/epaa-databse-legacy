import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import { LegacyCitizen } from './legacy-citizen.entity';

export interface LegacyConnectionProps {
  readonly cedulaCiudadano: string;
  readonly sector: number;
  readonly cuenta: number;
  readonly numeroDeMedidor: string | null;
  readonly direccion: string | null;
  readonly tarifa: string | null;
  readonly comentario: string | null;
  readonly secuencia: number | null;
  readonly numeroDeContrato: string | null;
  readonly alcantarillado: boolean;
  readonly estado: number;
  readonly codCatastralPredio: string | null;
  readonly terceraEdad: boolean;
  readonly fechaCreacion: string | null;
  readonly cedulaArrendatario: string | null;
  readonly codBarras: string | null;
  readonly latitud: number | null;
  readonly longitud: number | null;
  readonly numPersonas: number | null;
  readonly zona: number | null;
  readonly usuarioCreacion: string | null;
  readonly discapacidad: boolean;
  readonly estado2: number | null;
  readonly comentario3: string | null;
  readonly fallecido: boolean | null;
  readonly fechaFallecido: string | null;
  readonly porcTerceraEdad: number | null;
  readonly porcDiscapacidad: number | null;
  readonly tipoIdentificacion: number | null;
  readonly observacionOficina: string | null;
  readonly celular: string | null;
  readonly operadora: string | null;
  readonly detalleAcometida: string | null;
  readonly claveCatastral: string;
  readonly usuarioActualizacion: string | null;
  readonly codigoPredioActual: string | null;
}

export type CreateLegacyConnectionProps = {
  readonly cedulaCiudadano: string;
  readonly sector: number;
  readonly cuenta: number;
  readonly claveCatastral?: string | null;
  readonly numeroDeMedidor?: string | null;
  readonly direccion?: string | null;
  readonly tarifa?: string | null;
  readonly comentario?: string | null;
  readonly secuencia?: number | null;
  readonly numeroDeContrato?: string | null;
  readonly alcantarillado?: boolean;
  readonly estado?: number;
  readonly codCatastralPredio?: string | null;
  readonly terceraEdad?: boolean;
  readonly fechaCreacion?: string | null;
  readonly cedulaArrendatario?: string | null;
  readonly codBarras?: string | null;
  readonly latitud?: number | null;
  readonly longitud?: number | null;
  readonly numPersonas?: number | null;
  readonly zona?: number | null;
  readonly usuarioCreacion?: string | null;
  readonly discapacidad?: boolean;
  readonly estado2?: number | null;
  readonly comentario3?: string | null;
  readonly fallecido?: boolean | null;
  readonly fechaFallecido?: string | null;
  readonly porcTerceraEdad?: number | null;
  readonly porcDiscapacidad?: number | null;
  readonly tipoIdentificacion?: number | null;
  readonly observacionOficina?: string | null;
  readonly celular?: string | null;
  readonly operadora?: string | null;
  readonly detalleAcometida?: string | null;
  readonly usuarioActualizacion?: string | null;
  readonly codigoPredioActual?: string | null;
};

export type UpdateLegacyConnectionPatch = Partial<
  Omit<LegacyConnectionProps, 'claveCatastral' | 'sector' | 'cuenta'>
>;

/**
 * LegacyConnection — Entidad de Dominio para `dbo.AP_ACOMETIDAS` (SQL Server 2000 & 2022)
 *
 * SRP: encapsula las invariantes de una acometida legacy y la normalización de su
 * clave catastral (`${sector}-${cuenta}`).
 */
export class LegacyConnection {
  public readonly cedulaCiudadano: string;
  public readonly sector: number;
  public readonly cuenta: number;
  public readonly numeroDeMedidor: string | null;
  public readonly direccion: string | null;
  public readonly tarifa: string | null;
  public readonly comentario: string | null;
  public readonly secuencia: number | null;
  public readonly numeroDeContrato: string | null;
  public readonly alcantarillado: boolean;
  public readonly estado: number;
  public readonly codCatastralPredio: string | null;
  public readonly terceraEdad: boolean;
  public readonly fechaCreacion: string | null;
  public readonly cedulaArrendatario: string | null;
  public readonly codBarras: string | null;
  public readonly latitud: number | null;
  public readonly longitud: number | null;
  public readonly numPersonas: number | null;
  public readonly zona: number | null;
  public readonly usuarioCreacion: string | null;
  public readonly discapacidad: boolean;
  public readonly estado2: number | null;
  public readonly comentario3: string | null;
  public readonly fallecido: boolean | null;
  public readonly fechaFallecido: string | null;
  public readonly porcTerceraEdad: number | null;
  public readonly porcDiscapacidad: number | null;
  public readonly tipoIdentificacion: number | null;
  public readonly observacionOficina: string | null;
  public readonly celular: string | null;
  public readonly operadora: string | null;
  public readonly detalleAcometida: string | null;
  public readonly claveCatastral: string;
  public readonly usuarioActualizacion: string | null;
  public readonly codigoPredioActual: string | null;

  private constructor(props: LegacyConnectionProps) {
    this.cedulaCiudadano = props.cedulaCiudadano;
    this.sector = props.sector;
    this.cuenta = props.cuenta;
    this.numeroDeMedidor = props.numeroDeMedidor;
    this.direccion = props.direccion;
    this.tarifa = props.tarifa;
    this.comentario = props.comentario;
    this.secuencia = props.secuencia;
    this.numeroDeContrato = props.numeroDeContrato;
    this.alcantarillado = props.alcantarillado;
    this.estado = props.estado;
    this.codCatastralPredio = props.codCatastralPredio;
    this.terceraEdad = props.terceraEdad;
    this.fechaCreacion = props.fechaCreacion;
    this.cedulaArrendatario = props.cedulaArrendatario;
    this.codBarras = props.codBarras;
    this.latitud = props.latitud;
    this.longitud = props.longitud;
    this.numPersonas = props.numPersonas;
    this.zona = props.zona;
    this.usuarioCreacion = props.usuarioCreacion;
    this.discapacidad = props.discapacidad;
    this.estado2 = props.estado2;
    this.comentario3 = props.comentario3;
    this.fallecido = props.fallecido;
    this.fechaFallecido = props.fechaFallecido;
    this.porcTerceraEdad = props.porcTerceraEdad;
    this.porcDiscapacidad = props.porcDiscapacidad;
    this.tipoIdentificacion = props.tipoIdentificacion;
    this.observacionOficina = props.observacionOficina;
    this.celular = props.celular;
    this.operadora = props.operadora;
    this.detalleAcometida = props.detalleAcometida;
    this.claveCatastral = props.claveCatastral;
    this.usuarioActualizacion = props.usuarioActualizacion;
    this.codigoPredioActual = props.codigoPredioActual;
  }

  public static normalizeCadastralKey(raw: string): string {
    const key = String(raw ?? '').trim();
    if (!key) {
      throw new ValidationDomainException('clave_catastral is required.');
    }
    if (key.length > 30) {
      throw new ValidationDomainException(
        'clave_catastral must not exceed 30 characters.',
      );
    }
    return key;
  }

  public static createNew(
    input: CreateLegacyConnectionProps,
  ): LegacyConnection {
    const cedulaCiudadano = LegacyCitizen.normalizeCedula(
      input.cedulaCiudadano,
    );
    const sector = LegacyConnection.requirePositiveInt(input.sector, 'sector');
    const cuenta = LegacyConnection.requirePositiveInt(input.cuenta, 'cuenta');
    const derivedKey = `${sector}-${cuenta}`;
    const claveCatastral = input.claveCatastral
      ? LegacyConnection.normalizeCadastralKey(input.claveCatastral)
      : derivedKey;

    const porcTerceraEdad = LegacyConnection.normalizePercentage(
      input.porcTerceraEdad ?? 0,
      'porcTerceraEdad',
    );
    const porcDiscapacidad = LegacyConnection.normalizePercentage(
      input.porcDiscapacidad ?? 0,
      'porcDiscapacidad',
    );

    return new LegacyConnection({
      cedulaCiudadano,
      sector,
      cuenta,
      claveCatastral,
      numeroDeMedidor: LegacyConnection.normalizeOptionalText(
        input.numeroDeMedidor,
      ),
      direccion: LegacyConnection.normalizeOptionalText(input.direccion),
      tarifa:
        LegacyConnection.normalizeOptionalText(input.tarifa) ?? 'RESIDENCIAL',
      comentario:
        LegacyConnection.normalizeOptionalText(input.comentario) ?? '-',
      secuencia: LegacyConnection.normalizeOptionalInt(
        input.secuencia,
        'secuencia',
      ),
      numeroDeContrato: LegacyConnection.normalizeOptionalText(
        input.numeroDeContrato,
      ),
      alcantarillado: Boolean(input.alcantarillado ?? true),
      estado:
        LegacyConnection.normalizeOptionalInt(input.estado, 'estado') ?? 1,
      codCatastralPredio: LegacyConnection.normalizeOptionalText(
        input.codCatastralPredio,
      ),
      terceraEdad: Boolean(input.terceraEdad ?? false),
      fechaCreacion:
        LegacyConnection.normalizeOptionalIsoDate(
          input.fechaCreacion,
          'fechaCreacion',
        ) ?? new Date().toISOString(),
      cedulaArrendatario: LegacyConnection.normalizeOptionalText(
        input.cedulaArrendatario,
      ),
      codBarras: LegacyConnection.normalizeOptionalText(input.codBarras),
      latitud: LegacyConnection.normalizeOptionalFloat(
        input.latitud,
        'latitud',
      ),
      longitud: LegacyConnection.normalizeOptionalFloat(
        input.longitud,
        'longitud',
      ),
      numPersonas: LegacyConnection.normalizeOptionalInt(
        input.numPersonas,
        'numPersonas',
      ),
      zona: LegacyConnection.normalizeOptionalInt(input.zona, 'zona'),
      usuarioCreacion: LegacyConnection.normalizeOptionalText(
        input.usuarioCreacion,
      ),
      discapacidad: Boolean(input.discapacidad ?? false),
      estado2:
        LegacyConnection.normalizeOptionalInt(input.estado2, 'estado2') ?? 1,
      comentario3:
        LegacyConnection.normalizeOptionalText(input.comentario3) ?? 'NORMAL',
      fallecido:
        input.fallecido === undefined || input.fallecido === null
          ? null
          : Boolean(input.fallecido),
      fechaFallecido: LegacyConnection.normalizeOptionalIsoDate(
        input.fechaFallecido,
        'fechaFallecido',
      ),
      porcTerceraEdad,
      porcDiscapacidad,
      tipoIdentificacion:
        LegacyConnection.normalizeOptionalInt(
          input.tipoIdentificacion,
          'tipoIdentificacion',
        ) ?? 0,
      observacionOficina:
        LegacyConnection.normalizeOptionalText(input.observacionOficina) ?? '-',
      celular: LegacyConnection.normalizeOptionalText(input.celular),
      operadora: LegacyConnection.normalizeOptionalText(input.operadora),
      detalleAcometida: LegacyConnection.normalizeOptionalText(
        input.detalleAcometida,
      ),
      usuarioActualizacion: LegacyConnection.normalizeOptionalText(
        input.usuarioActualizacion,
      ),
      codigoPredioActual: LegacyConnection.normalizeOptionalText(
        input.codigoPredioActual,
      ),
    });
  }

  public static reconstitute(props: LegacyConnectionProps): LegacyConnection {
    return new LegacyConnection(props);
  }

  public static validateUpdatePatch(
    input: UpdateLegacyConnectionPatch,
  ): UpdateLegacyConnectionPatch {
    if (!input || typeof input !== 'object') {
      throw new ValidationDomainException(
        'At least one field must be provided to update the connection.',
      );
    }

    const patch: Record<string, unknown> = {};

    if (input.cedulaCiudadano !== undefined) {
      patch.cedulaCiudadano = LegacyCitizen.normalizeCedula(
        input.cedulaCiudadano,
      );
    }

    const nullableTextFields: ReadonlyArray<keyof UpdateLegacyConnectionPatch> =
      [
        'numeroDeMedidor',
        'direccion',
        'tarifa',
        'comentario',
        'numeroDeContrato',
        'codCatastralPredio',
        'cedulaArrendatario',
        'codBarras',
        'usuarioCreacion',
        'comentario3',
        'observacionOficina',
        'celular',
        'operadora',
        'detalleAcometida',
        'usuarioActualizacion',
        'codigoPredioActual',
      ];

    for (const key of nullableTextFields) {
      if (input[key] !== undefined) {
        patch[key] = LegacyConnection.normalizeOptionalText(
          input[key] as string | null,
        );
      }
    }

    const optionalIntFields: ReadonlyArray<keyof UpdateLegacyConnectionPatch> =
      [
        'secuencia',
        'estado',
        'numPersonas',
        'zona',
        'estado2',
        'tipoIdentificacion',
      ];

    for (const key of optionalIntFields) {
      if (input[key] !== undefined) {
        patch[key] = LegacyConnection.normalizeOptionalInt(
          input[key] as number | null,
          String(key),
        );
      }
    }

    if (input.latitud !== undefined) {
      patch.latitud = LegacyConnection.normalizeOptionalFloat(
        input.latitud,
        'latitud',
      );
    }
    if (input.longitud !== undefined) {
      patch.longitud = LegacyConnection.normalizeOptionalFloat(
        input.longitud,
        'longitud',
      );
    }

    if (input.alcantarillado !== undefined) {
      patch.alcantarillado = Boolean(input.alcantarillado);
    }
    if (input.terceraEdad !== undefined) {
      patch.terceraEdad = Boolean(input.terceraEdad);
    }
    if (input.discapacidad !== undefined) {
      patch.discapacidad = Boolean(input.discapacidad);
    }
    if (input.fallecido !== undefined) {
      patch.fallecido =
        input.fallecido === null ? null : Boolean(input.fallecido);
    }

    if (input.porcTerceraEdad !== undefined) {
      patch.porcTerceraEdad = LegacyConnection.normalizePercentage(
        input.porcTerceraEdad,
        'porcTerceraEdad',
      );
    }
    if (input.porcDiscapacidad !== undefined) {
      patch.porcDiscapacidad = LegacyConnection.normalizePercentage(
        input.porcDiscapacidad,
        'porcDiscapacidad',
      );
    }

    if (input.fechaCreacion !== undefined) {
      patch.fechaCreacion = LegacyConnection.normalizeOptionalIsoDate(
        input.fechaCreacion,
        'fechaCreacion',
      );
    }
    if (input.fechaFallecido !== undefined) {
      patch.fechaFallecido = LegacyConnection.normalizeOptionalIsoDate(
        input.fechaFallecido,
        'fechaFallecido',
      );
    }

    if (Object.keys(patch).length === 0) {
      throw new ValidationDomainException(
        'At least one valid field must be provided to update the connection.',
      );
    }

    return patch;
  }

  private static requirePositiveInt(value: number, fieldName: string): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      throw new ValidationDomainException(
        `${fieldName} must be a positive integer.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalText(value?: string | null): string | null {
    if (value === undefined || value === null) return null;
    const trimmed = String(value).trim();
    return trimmed === '' ? null : trimmed;
  }

  private static normalizeOptionalInt(
    value: number | null | undefined,
    fieldName: string,
  ): number | null {
    if (value === undefined || value === null) return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid integer.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalFloat(
    value: number | null | undefined,
    fieldName: string,
  ): number | null {
    if (value === undefined || value === null) return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid number.`,
      );
    }
    return parsed;
  }

  private static normalizePercentage(
    value: number | null | undefined,
    fieldName: string,
  ): number | null {
    const parsed = LegacyConnection.normalizeOptionalFloat(value, fieldName);
    if (parsed !== null && (parsed < 0 || parsed > 100)) {
      throw new ValidationDomainException(
        `${fieldName} must be between 0 and 100.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalIsoDate(
    value: string | null | undefined,
    fieldName: string,
  ): string | null {
    if (value === undefined || value === null) return null;
    const trimmed = String(value).trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid ISO date string.`,
      );
    }
    return parsed.toISOString();
  }
}
