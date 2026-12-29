export interface LegacyCitizenSqlRow {
  readonly CED_IDENT_CIUDADANO: string;
  readonly APELLIDOS_CIUDADANO: string | null;
  readonly NOMBRES_CIUDADANO: string | null;
  readonly CANTON: string | null;
  readonly CIUDAD_DOM_CIUDADANO: string | null;
  readonly DIRECCION_DOM_CIUDADANO: string | null;
  readonly TELEFONO_CIUDADANO: string | null;
  readonly Celular: string | null;
  readonly EMAIL_CIUDADANO: string | null;
  readonly FECHA_NAC_CIUDADANO: Date | string | null;
  readonly ESTADO_CIVIL_CIUDADANO: string | null;
  readonly PAIS: string | null;
  readonly VECINO_CIUDADANO: string | null;
  readonly Borrar_TipoIdentificacion: string | number | null;
  readonly Borrar_Usuario: string | null;
  readonly Bloqueado: boolean | number | string | null;
  readonly Sexo: string | null;
  readonly Conyuge: string | null;
  readonly Fallecido: boolean | number | string | null;
  readonly NumeroCargasFamiliares: number | string | null;
  readonly Profesion: string | null;
  readonly Celular2: string | null;
  readonly tipo_identificacion: string | number | null;
}

export interface CountSqlRow {
  readonly total: number | string;
}
