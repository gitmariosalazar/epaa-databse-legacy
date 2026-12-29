import {
  LegacyConnection,
  UpdateLegacyConnectionPatch,
} from '../../../../domain/entities/legacy-connection.entity';
import { LegacyConnectionFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { CONNECTION_SELECT_COLUMNS } from './legacy-connection-sqlserver2000.queries';
import type { ParameterizedSql } from './sql-literal.helper';

function toNullableDate(iso: string | null): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export class LegacyConnectionSQLServer2022Queries {
  private static buildWhere(filter: LegacyConnectionFilter): {
    whereClause: string;
    params: unknown[];
  } {
    const conditions: string[] = ['1 = 1'];
    const params: unknown[] = [];

    if (filter.search) {
      const pattern = `%${filter.search.toUpperCase()}%`;
      conditions.push(
        `(UPPER(LTRIM(RTRIM(ISNULL(a.clave_catastral, '')))) LIKE ? ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(a.CedulaCiudadano, '')))) LIKE ? ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(a.NumeroDeMedidor, '')))) LIKE ? ` +
          `OR UPPER(ISNULL(a.Direccion, '')) LIKE ?)`,
      );
      params.push(pattern, pattern, pattern, pattern);
    }

    if (filter.cedulaCiudadano) {
      conditions.push(`LTRIM(RTRIM(a.CedulaCiudadano)) = ?`);
      params.push(filter.cedulaCiudadano);
    }

    if (filter.sector !== undefined) {
      conditions.push(`a.Sector = ?`);
      params.push(filter.sector);
    }

    if (filter.cuenta !== undefined) {
      conditions.push(`a.Cuenta = ?`);
      params.push(filter.cuenta);
    }

    if (filter.tarifa) {
      conditions.push(`UPPER(LTRIM(RTRIM(ISNULL(a.Tarifa, '')))) = ?`);
      params.push(filter.tarifa.toUpperCase());
    }

    if (filter.estado !== undefined) {
      conditions.push(`a.Estado = ?`);
      params.push(filter.estado);
    }

    return {
      whereClause: conditions.join(' AND '),
      params,
    };
  }

  public static buildCountQuery(
    filter: LegacyConnectionFilter,
  ): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE ${whereClause};
      `,
      params,
    };
  }

  public static buildFindAllQuery(
    filter: LegacyConnectionFilter,
  ): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT ${CONNECTION_SELECT_COLUMNS}
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE ${whereClause}
        ORDER BY a.Sector ASC, a.Cuenta ASC
        OFFSET ? ROWS FETCH NEXT ? ROWS ONLY;
      `,
      params: [...params, filter.offset, filter.limit],
    };
  }

  public static buildFindByCadastralKeyQuery(
    claveCatastral: string,
  ): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT TOP 1 ${CONNECTION_SELECT_COLUMNS}
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE LTRIM(RTRIM(a.clave_catastral)) = ?;
      `,
      params: [claveCatastral],
    };
  }

  public static buildFindByCitizenIdQuery(cedula: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT ${CONNECTION_SELECT_COLUMNS}
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE LTRIM(RTRIM(a.CedulaCiudadano)) = ?
        ORDER BY a.Sector ASC, a.Cuenta ASC;
      `,
      params: [cedula],
    };
  }

  public static buildExistsQuery(
    claveCatastral: string,
    sector: number,
    cuenta: number,
  ): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE LTRIM(RTRIM(a.clave_catastral)) = ?
           OR (a.Sector = ? AND a.Cuenta = ?);
      `,
      params: [claveCatastral, sector, cuenta],
    };
  }

  public static buildCountByCitizenIdQuery(cedula: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        WHERE LTRIM(RTRIM(a.CedulaCiudadano)) = ?;
      `,
      params: [cedula],
    };
  }

  public static buildInsertQuery(conn: LegacyConnection): ParameterizedSql {
    return {
      sql: /*sql*/ `
        INSERT INTO dbo.AP_ACOMETIDAS (
          CedulaCiudadano,
          Sector,
          Cuenta,
          NumeroDeMedidor,
          Direccion,
          Tarifa,
          Comentario,
          Secuencia,
          NumeroDeContrato,
          Alcantarillado,
          Estado,
          COD_CATASTRAL_PREDIO,
          TerceraEdad,
          Fecha_Creacion,
          CedulaArrendatario,
          CodBarras,
          Latitud,
          Longitud,
          NumPersonas,
          Zona,
          UsuarioCreacion,
          Discapacidad,
          estado2,
          comentario3,
          fallecido,
          fecha_fallecido,
          porc_tercera_edad,
          porc_discapacidad,
          tipo_identificacion,
          observacion_oficina,
          celular,
          operadora,
          detalle_acometida,
          clave_catastral,
          usuario_actualizacion,
          codigo_predio_actual
        )
        VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        );
      `,
      params: [
        conn.cedulaCiudadano,
        conn.sector,
        conn.cuenta,
        conn.numeroDeMedidor,
        conn.direccion,
        conn.tarifa,
        conn.comentario,
        conn.secuencia,
        conn.numeroDeContrato,
        conn.alcantarillado ? 1 : 0,
        conn.estado,
        conn.codCatastralPredio,
        conn.terceraEdad ? 1 : 0,
        toNullableDate(conn.fechaCreacion),
        conn.cedulaArrendatario,
        conn.codBarras,
        conn.latitud,
        conn.longitud,
        conn.numPersonas,
        conn.zona,
        conn.usuarioCreacion,
        conn.discapacidad ? 1 : 0,
        conn.estado2,
        conn.comentario3,
        conn.fallecido === null ? null : conn.fallecido ? 1 : 0,
        toNullableDate(conn.fechaFallecido),
        conn.porcTerceraEdad,
        conn.porcDiscapacidad,
        conn.tipoIdentificacion,
        conn.observacionOficina,
        conn.celular,
        conn.operadora,
        conn.detalleAcometida,
        conn.claveCatastral,
        conn.usuarioActualizacion,
        conn.codigoPredioActual,
      ],
    };
  }

  public static buildUpdateQuery(
    claveCatastral: string,
    patch: UpdateLegacyConnectionPatch,
  ): ParameterizedSql {
    const assignments: string[] = [];
    const params: unknown[] = [];

    const push = (column: string, value: unknown) => {
      assignments.push(`${column} = ?`);
      params.push(value);
    };

    if (patch.cedulaCiudadano !== undefined)
      push('CedulaCiudadano', patch.cedulaCiudadano);
    if (patch.numeroDeMedidor !== undefined)
      push('NumeroDeMedidor', patch.numeroDeMedidor);
    if (patch.direccion !== undefined) push('Direccion', patch.direccion);
    if (patch.tarifa !== undefined) push('Tarifa', patch.tarifa);
    if (patch.comentario !== undefined) push('Comentario', patch.comentario);
    if (patch.secuencia !== undefined) push('Secuencia', patch.secuencia);
    if (patch.numeroDeContrato !== undefined)
      push('NumeroDeContrato', patch.numeroDeContrato);
    if (patch.alcantarillado !== undefined)
      push('Alcantarillado', patch.alcantarillado ? 1 : 0);
    if (patch.estado !== undefined) push('Estado', patch.estado);
    if (patch.codCatastralPredio !== undefined)
      push('COD_CATASTRAL_PREDIO', patch.codCatastralPredio);
    if (patch.terceraEdad !== undefined)
      push('TerceraEdad', patch.terceraEdad ? 1 : 0);
    if (patch.fechaCreacion !== undefined)
      push('Fecha_Creacion', toNullableDate(patch.fechaCreacion));
    if (patch.cedulaArrendatario !== undefined)
      push('CedulaArrendatario', patch.cedulaArrendatario);
    if (patch.codBarras !== undefined) push('CodBarras', patch.codBarras);
    if (patch.latitud !== undefined) push('Latitud', patch.latitud);
    if (patch.longitud !== undefined) push('Longitud', patch.longitud);
    if (patch.numPersonas !== undefined) push('NumPersonas', patch.numPersonas);
    if (patch.zona !== undefined) push('Zona', patch.zona);
    if (patch.usuarioCreacion !== undefined)
      push('UsuarioCreacion', patch.usuarioCreacion);
    if (patch.discapacidad !== undefined)
      push('Discapacidad', patch.discapacidad ? 1 : 0);
    if (patch.estado2 !== undefined) push('estado2', patch.estado2);
    if (patch.comentario3 !== undefined) push('comentario3', patch.comentario3);
    if (patch.fallecido !== undefined)
      push(
        'fallecido',
        patch.fallecido === null ? null : patch.fallecido ? 1 : 0,
      );
    if (patch.fechaFallecido !== undefined)
      push('fecha_fallecido', toNullableDate(patch.fechaFallecido));
    if (patch.porcTerceraEdad !== undefined)
      push('porc_tercera_edad', patch.porcTerceraEdad);
    if (patch.porcDiscapacidad !== undefined)
      push('porc_discapacidad', patch.porcDiscapacidad);
    if (patch.tipoIdentificacion !== undefined)
      push('tipo_identificacion', patch.tipoIdentificacion);
    if (patch.observacionOficina !== undefined)
      push('observacion_oficina', patch.observacionOficina);
    if (patch.celular !== undefined) push('celular', patch.celular);
    if (patch.operadora !== undefined) push('operadora', patch.operadora);
    if (patch.detalleAcometida !== undefined)
      push('detalle_acometida', patch.detalleAcometida);
    if (patch.usuarioActualizacion !== undefined)
      push('usuario_actualizacion', patch.usuarioActualizacion);
    if (patch.codigoPredioActual !== undefined)
      push('codigo_predio_actual', patch.codigoPredioActual);

    params.push(claveCatastral);

    return {
      sql: /*sql*/ `
        UPDATE dbo.AP_ACOMETIDAS
        SET ${assignments.join(', ')}
        WHERE LTRIM(RTRIM(clave_catastral)) = ?;
      `,
      params,
    };
  }

  public static buildDeleteQuery(claveCatastral: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        DELETE FROM dbo.AP_ACOMETIDAS
        WHERE LTRIM(RTRIM(clave_catastral)) = ?;
      `,
      params: [claveCatastral],
    };
  }
}
