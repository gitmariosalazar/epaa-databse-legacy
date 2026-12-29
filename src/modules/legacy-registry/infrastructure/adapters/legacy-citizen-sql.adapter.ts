import { LegacyCitizen } from '../../domain/entities/legacy-citizen.entity';
import type { LegacyCitizenSqlRow } from '../interfaces/sql/legacy-citizen.sql.interface';

function trimNullable(
  value: string | number | null | undefined,
): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function toBoolean(
  value: boolean | number | string | null | undefined,
): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === '1' || normalized === 'true' || normalized === 'si';
  }
  return false;
}

function toNullableNumber(
  value: number | string | null | undefined,
): number | null {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toNullableIsoDate(
  value: Date | string | null | undefined,
): string | null {
  if (value === undefined || value === null) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? trimmed : parsed.toISOString();
}

export class LegacyCitizenSqlAdapter {
  public static toEntity(row: LegacyCitizenSqlRow): LegacyCitizen {
    return LegacyCitizen.reconstitute({
      cedula: String(row.CED_IDENT_CIUDADANO ?? '').trim(),
      apellidos: String(row.APELLIDOS_CIUDADANO ?? '').trim(),
      nombres: String(row.NOMBRES_CIUDADANO ?? '').trim(),
      canton: trimNullable(row.CANTON),
      ciudadDomicilio: trimNullable(row.CIUDAD_DOM_CIUDADANO),
      direccionDomicilio: trimNullable(row.DIRECCION_DOM_CIUDADANO),
      telefono: trimNullable(row.TELEFONO_CIUDADANO),
      celular: trimNullable(row.Celular),
      email: trimNullable(row.EMAIL_CIUDADANO),
      fechaNacimiento: toNullableIsoDate(row.FECHA_NAC_CIUDADANO),
      estadoCivil: trimNullable(row.ESTADO_CIVIL_CIUDADANO),
      pais: trimNullable(row.PAIS),
      vecino: trimNullable(row.VECINO_CIUDADANO),
      borrarTipoIdentificacion: trimNullable(row.Borrar_TipoIdentificacion),
      borrarUsuario: trimNullable(row.Borrar_Usuario),
      bloqueado: toBoolean(row.Bloqueado),
      sexo: trimNullable(row.Sexo),
      conyuge: trimNullable(row.Conyuge),
      fallecido: toBoolean(row.Fallecido),
      numeroCargasFamiliares: toNullableNumber(row.NumeroCargasFamiliares),
      profesion: trimNullable(row.Profesion),
      celular2: trimNullable(row.Celular2),
      tipoIdentificacion: trimNullable(row.tipo_identificacion),
    });
  }

  public static toEntityList(
    rows: readonly LegacyCitizenSqlRow[],
  ): LegacyCitizen[] {
    return rows.map((row) => LegacyCitizenSqlAdapter.toEntity(row));
  }
}
