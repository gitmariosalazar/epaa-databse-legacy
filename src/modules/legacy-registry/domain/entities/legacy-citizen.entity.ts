import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import {
  LegacyContactInput,
  LegacyContactListNormalizer,
} from '../value-objects/legacy-contact-list.normalizer';

export interface LegacyCitizenProps {
  readonly cedula: string;
  readonly apellidos: string;
  readonly nombres: string;
  readonly canton: string | null;
  readonly ciudadDomicilio: string | null;
  readonly direccionDomicilio: string | null;
  readonly telefono: string | null;
  readonly celular: string | null;
  readonly email: string | null;
  readonly fechaNacimiento: string | null;
  readonly estadoCivil: string | null;
  readonly pais: string | null;
  readonly vecino: string | null;
  readonly borrarTipoIdentificacion: string | null;
  readonly borrarUsuario: string | null;
  readonly bloqueado: boolean;
  readonly sexo: string | null;
  readonly conyuge: string | null;
  readonly fallecido: boolean;
  readonly numeroCargasFamiliares: number | null;
  readonly profesion: string | null;
  readonly celular2: string | null;
  readonly tipoIdentificacion: string | null;
}

export type CreateLegacyCitizenProps = {
  readonly cedula: string;
  readonly apellidos: string;
  readonly nombres: string;
  readonly canton?: string | null;
  readonly ciudadDomicilio?: string | null;
  readonly direccionDomicilio?: string | null;
  readonly telefono?: LegacyContactInput;
  readonly celular?: LegacyContactInput;
  readonly email?: LegacyContactInput;
  readonly fechaNacimiento?: string | null;
  readonly estadoCivil?: string | null;
  readonly pais?: string | null;
  readonly vecino?: string | null;
  readonly borrarTipoIdentificacion?: string | null;
  readonly borrarUsuario?: string | null;
  readonly bloqueado?: boolean;
  readonly sexo?: string | null;
  readonly conyuge?: string | null;
  readonly fallecido?: boolean;
  readonly numeroCargasFamiliares?: number | null;
  readonly profesion?: string | null;
  readonly celular2?: LegacyContactInput;
  readonly tipoIdentificacion?: string | null;
};

export type UpdateLegacyCitizenInput = Partial<
  Omit<
    LegacyCitizenProps,
    'cedula' | 'telefono' | 'celular' | 'celular2' | 'email'
  > & {
    readonly telefono: LegacyContactInput;
    readonly celular: LegacyContactInput;
    readonly celular2: LegacyContactInput;
    readonly email: LegacyContactInput;
  }
>;

export type UpdateLegacyCitizenPatch = Partial<
  Omit<LegacyCitizenProps, 'cedula'>
>;

/**
 * LegacyCitizen — Entidad de Dominio para `dbo.CIUDADANO` (SQL Server 2000 & 2022)
 *
 * SRP: encapsula las invariantes de negocio y normalización de un ciudadano legacy.
 */
export class LegacyCitizen {
  public readonly cedula: string;
  public readonly apellidos: string;
  public readonly nombres: string;
  public readonly canton: string | null;
  public readonly ciudadDomicilio: string | null;
  public readonly direccionDomicilio: string | null;
  public readonly telefono: string | null;
  public readonly celular: string | null;
  public readonly email: string | null;
  public readonly fechaNacimiento: string | null;
  public readonly estadoCivil: string | null;
  public readonly pais: string | null;
  public readonly vecino: string | null;
  public readonly borrarTipoIdentificacion: string | null;
  public readonly borrarUsuario: string | null;
  public readonly bloqueado: boolean;
  public readonly sexo: string | null;
  public readonly conyuge: string | null;
  public readonly fallecido: boolean;
  public readonly numeroCargasFamiliares: number | null;
  public readonly profesion: string | null;
  public readonly celular2: string | null;
  public readonly tipoIdentificacion: string | null;

  private constructor(props: LegacyCitizenProps) {
    this.cedula = props.cedula;
    this.apellidos = props.apellidos;
    this.nombres = props.nombres;
    this.canton = props.canton;
    this.ciudadDomicilio = props.ciudadDomicilio;
    this.direccionDomicilio = props.direccionDomicilio;
    this.telefono = props.telefono;
    this.celular = props.celular;
    this.email = props.email;
    this.fechaNacimiento = props.fechaNacimiento;
    this.estadoCivil = props.estadoCivil;
    this.pais = props.pais;
    this.vecino = props.vecino;
    this.borrarTipoIdentificacion = props.borrarTipoIdentificacion;
    this.borrarUsuario = props.borrarUsuario;
    this.bloqueado = props.bloqueado;
    this.sexo = props.sexo;
    this.conyuge = props.conyuge;
    this.fallecido = props.fallecido;
    this.numeroCargasFamiliares = props.numeroCargasFamiliares;
    this.profesion = props.profesion;
    this.celular2 = props.celular2;
    this.tipoIdentificacion = props.tipoIdentificacion;
  }

  public static normalizeCedula(raw: string): string {
    const cedula = String(raw ?? '').trim();
    if (!cedula) {
      throw new ValidationDomainException(
        'CED_IDENT_CIUDADANO (cedula) is required.',
      );
    }
    if (cedula.length > 20) {
      throw new ValidationDomainException(
        'CED_IDENT_CIUDADANO (cedula) must not exceed 20 characters.',
      );
    }
    return cedula;
  }

  public static createNew(input: CreateLegacyCitizenProps): LegacyCitizen {
    const cedula = LegacyCitizen.normalizeCedula(input.cedula);
    const apellidos = String(input.apellidos ?? '').trim();
    const nombres = String(input.nombres ?? '').trim();

    if (!apellidos) {
      throw new ValidationDomainException(
        'APELLIDOS_CIUDADANO (apellidos) is required.',
      );
    }
    if (!nombres) {
      throw new ValidationDomainException(
        'NOMBRES_CIUDADANO (nombres) is required.',
      );
    }

    const cargas = LegacyCitizen.normalizeOptionalInt(
      input.numeroCargasFamiliares,
      'numeroCargasFamiliares',
    );
    if (cargas !== null && cargas < 0) {
      throw new ValidationDomainException(
        'numeroCargasFamiliares must be greater than or equal to 0.',
      );
    }

    return new LegacyCitizen({
      cedula,
      apellidos,
      nombres,
      canton: LegacyCitizen.normalizeOptionalText(input.canton),
      ciudadDomicilio: LegacyCitizen.normalizeOptionalText(
        input.ciudadDomicilio,
      ),
      direccionDomicilio: LegacyCitizen.normalizeOptionalText(
        input.direccionDomicilio,
      ),
      telefono: LegacyContactListNormalizer.normalize(input.telefono),
      celular: LegacyContactListNormalizer.normalize(input.celular),
      email: LegacyContactListNormalizer.normalize(input.email),
      fechaNacimiento: LegacyCitizen.normalizeOptionalIsoDate(
        input.fechaNacimiento,
        'fechaNacimiento',
      ),
      estadoCivil: LegacyCitizen.normalizeOptionalText(input.estadoCivil),
      pais: LegacyCitizen.normalizeOptionalText(input.pais) ?? 'ECUADOR',
      vecino: LegacyCitizen.normalizeOptionalText(input.vecino),
      borrarTipoIdentificacion: LegacyCitizen.normalizeOptionalText(
        input.borrarTipoIdentificacion,
      ),
      borrarUsuario: LegacyCitizen.normalizeOptionalText(input.borrarUsuario),
      bloqueado: Boolean(input.bloqueado ?? false),
      sexo: LegacyCitizen.normalizeOptionalText(input.sexo),
      conyuge: LegacyCitizen.normalizeOptionalText(input.conyuge),
      fallecido: Boolean(input.fallecido ?? false),
      numeroCargasFamiliares: cargas ?? 0,
      profesion: LegacyCitizen.normalizeOptionalText(input.profesion),
      celular2: LegacyContactListNormalizer.normalize(input.celular2),
      tipoIdentificacion: LegacyCitizen.normalizeOptionalText(
        input.tipoIdentificacion,
      ),
    });
  }

  public static reconstitute(props: LegacyCitizenProps): LegacyCitizen {
    return new LegacyCitizen(props);
  }

  public static validateUpdatePatch(
    input: UpdateLegacyCitizenInput,
  ): UpdateLegacyCitizenPatch {
    if (!input || typeof input !== 'object') {
      throw new ValidationDomainException(
        'At least one field must be provided to update the citizen.',
      );
    }

    const patch: Record<string, unknown> = {};

    if (input.apellidos !== undefined) {
      const apellidos = String(input.apellidos ?? '').trim();
      if (!apellidos) {
        throw new ValidationDomainException(
          'APELLIDOS_CIUDADANO (apellidos) cannot be empty.',
        );
      }
      patch.apellidos = apellidos;
    }

    if (input.nombres !== undefined) {
      const nombres = String(input.nombres ?? '').trim();
      if (!nombres) {
        throw new ValidationDomainException(
          'NOMBRES_CIUDADANO (nombres) cannot be empty.',
        );
      }
      patch.nombres = nombres;
    }

    const nullableTextFields: ReadonlyArray<
      Exclude<
        keyof UpdateLegacyCitizenPatch,
        | 'apellidos'
        | 'nombres'
        | 'telefono'
        | 'celular'
        | 'celular2'
        | 'email'
        | 'fechaNacimiento'
        | 'bloqueado'
        | 'fallecido'
        | 'numeroCargasFamiliares'
      >
    > = [
      'canton',
      'ciudadDomicilio',
      'direccionDomicilio',
      'estadoCivil',
      'pais',
      'vecino',
      'borrarTipoIdentificacion',
      'borrarUsuario',
      'sexo',
      'conyuge',
      'profesion',
      'tipoIdentificacion',
    ];

    for (const key of nullableTextFields) {
      if (input[key] !== undefined) {
        patch[key] = LegacyCitizen.normalizeOptionalText(
          input[key] as string | null,
        );
      }
    }

    const contactFields: ReadonlyArray<
      'telefono' | 'celular' | 'celular2' | 'email'
    > = ['telefono', 'celular', 'celular2', 'email'];

    for (const key of contactFields) {
      if (input[key] !== undefined) {
        patch[key] = LegacyContactListNormalizer.normalize(input[key]);
      }
    }

    if (input.fechaNacimiento !== undefined) {
      patch.fechaNacimiento = LegacyCitizen.normalizeOptionalIsoDate(
        input.fechaNacimiento,
        'fechaNacimiento',
      );
    }

    if (input.bloqueado !== undefined) {
      patch.bloqueado = Boolean(input.bloqueado);
    }

    if (input.fallecido !== undefined) {
      patch.fallecido = Boolean(input.fallecido);
    }

    if (input.numeroCargasFamiliares !== undefined) {
      const cargas = LegacyCitizen.normalizeOptionalInt(
        input.numeroCargasFamiliares,
        'numeroCargasFamiliares',
      );
      if (cargas !== null && cargas < 0) {
        throw new ValidationDomainException(
          'numeroCargasFamiliares must be greater than or equal to 0.',
        );
      }
      patch.numeroCargasFamiliares = cargas;
    }

    if (Object.keys(patch).length === 0) {
      throw new ValidationDomainException(
        'At least one valid field must be provided to update the citizen.',
      );
    }

    return patch;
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
