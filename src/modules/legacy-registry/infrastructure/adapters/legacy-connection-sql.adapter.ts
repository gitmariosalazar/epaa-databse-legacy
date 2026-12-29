import { LegacyConnection } from '../../domain/entities/legacy-connection.entity';
import type { LegacyConnectionSqlRow } from '../interfaces/sql/legacy-connection.sql.interface';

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

function toNullableBoolean(
  value: boolean | number | string | null | undefined,
): boolean | null {
  if (value === undefined || value === null || value === '') return null;
  return toBoolean(value);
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

export class LegacyConnectionSqlAdapter {
  public static toEntity(row: LegacyConnectionSqlRow): LegacyConnection {
    const sector = Number(row.Sector ?? 0);
    const cuenta = Number(row.Cuenta ?? 0);
    const claveCatastral =
      trimNullable(row.clave_catastral) ?? `${sector}-${cuenta}`;

    return LegacyConnection.reconstitute({
      cedulaCiudadano: String(row.CedulaCiudadano ?? '').trim(),
      sector,
      cuenta,
      numeroDeMedidor: trimNullable(row.NumeroDeMedidor),
      direccion: trimNullable(row.Direccion),
      tarifa: trimNullable(row.Tarifa),
      comentario: trimNullable(row.Comentario),
      secuencia: toNullableNumber(row.Secuencia),
      numeroDeContrato: trimNullable(row.NumeroDeContrato),
      alcantarillado: toBoolean(row.Alcantarillado),
      estado: toNullableNumber(row.Estado) ?? 0,
      codCatastralPredio: trimNullable(row.COD_CATASTRAL_PREDIO),
      terceraEdad: toBoolean(row.TerceraEdad),
      fechaCreacion: toNullableIsoDate(row.Fecha_Creacion),
      cedulaArrendatario: trimNullable(row.CedulaArrendatario),
      codBarras: trimNullable(row.CodBarras),
      latitud: toNullableNumber(row.Latitud),
      longitud: toNullableNumber(row.Longitud),
      numPersonas: toNullableNumber(row.NumPersonas),
      zona: toNullableNumber(row.Zona),
      usuarioCreacion: trimNullable(row.UsuarioCreacion),
      discapacidad: toBoolean(row.Discapacidad),
      estado2: toNullableNumber(row.estado2),
      comentario3: trimNullable(row.comentario3),
      fallecido: toNullableBoolean(row.fallecido),
      fechaFallecido: toNullableIsoDate(row.fecha_fallecido),
      porcTerceraEdad: toNullableNumber(row.porc_tercera_edad),
      porcDiscapacidad: toNullableNumber(row.porc_discapacidad),
      tipoIdentificacion: toNullableNumber(row.tipo_identificacion),
      observacionOficina: trimNullable(row.observacion_oficina),
      celular: trimNullable(row.celular),
      operadora: trimNullable(row.operadora),
      detalleAcometida: trimNullable(row.detalle_acometida),
      claveCatastral,
      usuarioActualizacion: trimNullable(row.usuario_actualizacion),
      codigoPredioActual: trimNullable(row.codigo_predio_actual),
    });
  }

  public static toEntityList(
    rows: readonly LegacyConnectionSqlRow[],
  ): LegacyConnection[] {
    return rows.map((row) => LegacyConnectionSqlAdapter.toEntity(row));
  }
}
