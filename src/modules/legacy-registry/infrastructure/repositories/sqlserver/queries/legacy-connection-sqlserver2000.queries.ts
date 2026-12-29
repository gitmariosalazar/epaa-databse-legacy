import {
  LegacyConnection,
  UpdateLegacyConnectionPatch,
} from '../../../../domain/entities/legacy-connection.entity';
import { LegacyConnectionFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { SqlLiteralHelper } from './sql-literal.helper';

export const CONNECTION_SELECT_COLUMNS = /*sql*/ `
  a.CedulaCiudadano,
  a.Sector,
  a.Cuenta,
  a.NumeroDeMedidor,
  a.Direccion,
  a.Tarifa,
  a.Comentario,
  a.Secuencia,
  a.NumeroDeContrato,
  a.Alcantarillado,
  a.Estado,
  a.COD_CATASTRAL_PREDIO,
  a.TerceraEdad,
  a.Fecha_Creacion,
  a.CedulaArrendatario,
  a.CodBarras,
  a.Latitud,
  a.Longitud,
  a.NumPersonas,
  a.Zona,
  a.UsuarioCreacion,
  a.Discapacidad,
  a.estado2,
  a.comentario3,
  a.fallecido,
  a.fecha_fallecido,
  a.porc_tercera_edad,
  a.porc_discapacidad,
  a.tipo_identificacion,
  a.observacion_oficina,
  a.celular,
  a.operadora,
  a.detalle_acometida,
  a.clave_catastral,
  a.usuario_actualizacion,
  a.codigo_predio_actual
`;

export class LegacyConnectionSQLServer2000Queries {
  private static buildWhereClause(filter: LegacyConnectionFilter): string {
    const conditions: string[] = ['1 = 1'];

    if (filter.search) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.search.toUpperCase(),
      );
      conditions.push(
        `(UPPER(LTRIM(RTRIM(ISNULL(a.clave_catastral, '')))) LIKE '%${escaped}%' ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(a.CedulaCiudadano, '')))) LIKE '%${escaped}%' ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(a.NumeroDeMedidor, '')))) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(a.Direccion, '')) LIKE '%${escaped}%')`,
      );
    }

    if (filter.cedulaCiudadano) {
      conditions.push(
        `LTRIM(RTRIM(a.CedulaCiudadano)) = ${SqlLiteralHelper.toVarchar(filter.cedulaCiudadano)}`,
      );
    }

    if (filter.sector !== undefined) {
      conditions.push(`a.Sector = ${SqlLiteralHelper.toInt(filter.sector)}`);
    }

    if (filter.cuenta !== undefined) {
      conditions.push(`a.Cuenta = ${SqlLiteralHelper.toInt(filter.cuenta)}`);
    }

    if (filter.tarifa) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.tarifa.toUpperCase(),
      );
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(a.Tarifa, '')))) = '${escaped}'`,
      );
    }

    if (filter.estado !== undefined) {
      conditions.push(`a.Estado = ${SqlLiteralHelper.toInt(filter.estado)}`);
    }

    return conditions.join(' AND ');
  }

  public static buildCountQuery(filter: LegacyConnectionFilter): string {
    const whereClause = this.buildWhereClause(filter);
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE ${whereClause};
    `;
  }

  public static buildFindAllQuery(filter: LegacyConnectionFilter): string {
    const whereClause = this.buildWhereClause(filter);
    const topN = Math.trunc(filter.offset + filter.limit);
    const offset = Math.trunc(filter.offset);

    return /*sql*/ `
      SET NOCOUNT ON;
      IF OBJECT_ID('tempdb..#tmp_legacy_connections_page') IS NOT NULL
        DROP TABLE #tmp_legacy_connections_page;

      CREATE TABLE #tmp_legacy_connections_page (
        rn INT IDENTITY(1, 1) PRIMARY KEY,
        sector_id INT NOT NULL,
        cuenta_id INT NOT NULL
      );

      INSERT INTO #tmp_legacy_connections_page (sector_id, cuenta_id)
      SELECT TOP ${topN} a.Sector, a.Cuenta
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE ${whereClause}
      ORDER BY a.Sector ASC, a.Cuenta ASC;

      SELECT ${CONNECTION_SELECT_COLUMNS}
      FROM #tmp_legacy_connections_page p
      INNER JOIN dbo.AP_ACOMETIDAS a WITH (NOLOCK)
        ON a.Sector = p.sector_id AND a.Cuenta = p.cuenta_id
      WHERE p.rn > ${offset}
      ORDER BY p.rn ASC;

      DROP TABLE #tmp_legacy_connections_page;
    `;
  }

  public static buildFindByCadastralKeyQuery(claveCatastral: string): string {
    return /*sql*/ `
      SELECT TOP 1 ${CONNECTION_SELECT_COLUMNS}
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE LTRIM(RTRIM(a.clave_catastral)) = ${SqlLiteralHelper.toVarchar(claveCatastral)};
    `;
  }

  public static buildFindByCitizenIdQuery(cedula: string): string {
    return /*sql*/ `
      SELECT ${CONNECTION_SELECT_COLUMNS}
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE LTRIM(RTRIM(a.CedulaCiudadano)) = ${SqlLiteralHelper.toVarchar(cedula)}
      ORDER BY a.Sector ASC, a.Cuenta ASC;
    `;
  }

  public static buildExistsQuery(
    claveCatastral: string,
    sector: number,
    cuenta: number,
  ): string {
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE LTRIM(RTRIM(a.clave_catastral)) = ${SqlLiteralHelper.toVarchar(claveCatastral)}
         OR (a.Sector = ${SqlLiteralHelper.toInt(sector)} AND a.Cuenta = ${SqlLiteralHelper.toInt(cuenta)});
    `;
  }

  public static buildCountByCitizenIdQuery(cedula: string): string {
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.AP_ACOMETIDAS a WITH (NOLOCK)
      WHERE LTRIM(RTRIM(a.CedulaCiudadano)) = ${SqlLiteralHelper.toVarchar(cedula)};
    `;
  }

  public static buildInsertQuery(conn: LegacyConnection): string {
    return /*sql*/ `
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
        ${SqlLiteralHelper.toVarchar(conn.cedulaCiudadano)},
        ${SqlLiteralHelper.toInt(conn.sector)},
        ${SqlLiteralHelper.toInt(conn.cuenta)},
        ${SqlLiteralHelper.toVarchar(conn.numeroDeMedidor)},
        ${SqlLiteralHelper.toVarchar(conn.direccion)},
        ${SqlLiteralHelper.toVarchar(conn.tarifa)},
        ${SqlLiteralHelper.toVarchar(conn.comentario)},
        ${SqlLiteralHelper.toInt(conn.secuencia)},
        ${SqlLiteralHelper.toVarchar(conn.numeroDeContrato)},
        ${SqlLiteralHelper.toBit(conn.alcantarillado)},
        ${SqlLiteralHelper.toInt(conn.estado)},
        ${SqlLiteralHelper.toVarchar(conn.codCatastralPredio)},
        ${SqlLiteralHelper.toBit(conn.terceraEdad)},
        ${SqlLiteralHelper.toDateTime(conn.fechaCreacion)},
        ${SqlLiteralHelper.toVarchar(conn.cedulaArrendatario)},
        ${SqlLiteralHelper.toVarchar(conn.codBarras)},
        ${SqlLiteralHelper.toNumber(conn.latitud)},
        ${SqlLiteralHelper.toNumber(conn.longitud)},
        ${SqlLiteralHelper.toInt(conn.numPersonas)},
        ${SqlLiteralHelper.toInt(conn.zona)},
        ${SqlLiteralHelper.toVarchar(conn.usuarioCreacion)},
        ${SqlLiteralHelper.toBit(conn.discapacidad)},
        ${SqlLiteralHelper.toInt(conn.estado2)},
        ${SqlLiteralHelper.toVarchar(conn.comentario3)},
        ${SqlLiteralHelper.toBit(conn.fallecido)},
        ${SqlLiteralHelper.toDateTime(conn.fechaFallecido)},
        ${SqlLiteralHelper.toNumber(conn.porcTerceraEdad)},
        ${SqlLiteralHelper.toNumber(conn.porcDiscapacidad)},
        ${SqlLiteralHelper.toInt(conn.tipoIdentificacion)},
        ${SqlLiteralHelper.toVarchar(conn.observacionOficina)},
        ${SqlLiteralHelper.toVarchar(conn.celular)},
        ${SqlLiteralHelper.toVarchar(conn.operadora)},
        ${SqlLiteralHelper.toVarchar(conn.detalleAcometida)},
        ${SqlLiteralHelper.toVarchar(conn.claveCatastral)},
        ${SqlLiteralHelper.toVarchar(conn.usuarioActualizacion)},
        ${SqlLiteralHelper.toVarchar(conn.codigoPredioActual)}
      );
    `;
  }

  public static buildUpdateQuery(
    claveCatastral: string,
    patch: UpdateLegacyConnectionPatch,
  ): string {
    const assignments: string[] = [];

    if (patch.cedulaCiudadano !== undefined) {
      assignments.push(
        `CedulaCiudadano = ${SqlLiteralHelper.toVarchar(patch.cedulaCiudadano)}`,
      );
    }
    if (patch.numeroDeMedidor !== undefined) {
      assignments.push(
        `NumeroDeMedidor = ${SqlLiteralHelper.toVarchar(patch.numeroDeMedidor)}`,
      );
    }
    if (patch.direccion !== undefined) {
      assignments.push(
        `Direccion = ${SqlLiteralHelper.toVarchar(patch.direccion)}`,
      );
    }
    if (patch.tarifa !== undefined) {
      assignments.push(`Tarifa = ${SqlLiteralHelper.toVarchar(patch.tarifa)}`);
    }
    if (patch.comentario !== undefined) {
      assignments.push(
        `Comentario = ${SqlLiteralHelper.toVarchar(patch.comentario)}`,
      );
    }
    if (patch.secuencia !== undefined) {
      assignments.push(
        `Secuencia = ${SqlLiteralHelper.toInt(patch.secuencia)}`,
      );
    }
    if (patch.numeroDeContrato !== undefined) {
      assignments.push(
        `NumeroDeContrato = ${SqlLiteralHelper.toVarchar(patch.numeroDeContrato)}`,
      );
    }
    if (patch.alcantarillado !== undefined) {
      assignments.push(
        `Alcantarillado = ${SqlLiteralHelper.toBit(patch.alcantarillado)}`,
      );
    }
    if (patch.estado !== undefined) {
      assignments.push(`Estado = ${SqlLiteralHelper.toInt(patch.estado)}`);
    }
    if (patch.codCatastralPredio !== undefined) {
      assignments.push(
        `COD_CATASTRAL_PREDIO = ${SqlLiteralHelper.toVarchar(patch.codCatastralPredio)}`,
      );
    }
    if (patch.terceraEdad !== undefined) {
      assignments.push(
        `TerceraEdad = ${SqlLiteralHelper.toBit(patch.terceraEdad)}`,
      );
    }
    if (patch.fechaCreacion !== undefined) {
      assignments.push(
        `Fecha_Creacion = ${SqlLiteralHelper.toDateTime(patch.fechaCreacion)}`,
      );
    }
    if (patch.cedulaArrendatario !== undefined) {
      assignments.push(
        `CedulaArrendatario = ${SqlLiteralHelper.toVarchar(patch.cedulaArrendatario)}`,
      );
    }
    if (patch.codBarras !== undefined) {
      assignments.push(
        `CodBarras = ${SqlLiteralHelper.toVarchar(patch.codBarras)}`,
      );
    }
    if (patch.latitud !== undefined) {
      assignments.push(`Latitud = ${SqlLiteralHelper.toNumber(patch.latitud)}`);
    }
    if (patch.longitud !== undefined) {
      assignments.push(
        `Longitud = ${SqlLiteralHelper.toNumber(patch.longitud)}`,
      );
    }
    if (patch.numPersonas !== undefined) {
      assignments.push(
        `NumPersonas = ${SqlLiteralHelper.toInt(patch.numPersonas)}`,
      );
    }
    if (patch.zona !== undefined) {
      assignments.push(`Zona = ${SqlLiteralHelper.toInt(patch.zona)}`);
    }
    if (patch.usuarioCreacion !== undefined) {
      assignments.push(
        `UsuarioCreacion = ${SqlLiteralHelper.toVarchar(patch.usuarioCreacion)}`,
      );
    }
    if (patch.discapacidad !== undefined) {
      assignments.push(
        `Discapacidad = ${SqlLiteralHelper.toBit(patch.discapacidad)}`,
      );
    }
    if (patch.estado2 !== undefined) {
      assignments.push(`estado2 = ${SqlLiteralHelper.toInt(patch.estado2)}`);
    }
    if (patch.comentario3 !== undefined) {
      assignments.push(
        `comentario3 = ${SqlLiteralHelper.toVarchar(patch.comentario3)}`,
      );
    }
    if (patch.fallecido !== undefined) {
      assignments.push(
        `fallecido = ${SqlLiteralHelper.toBit(patch.fallecido)}`,
      );
    }
    if (patch.fechaFallecido !== undefined) {
      assignments.push(
        `fecha_fallecido = ${SqlLiteralHelper.toDateTime(patch.fechaFallecido)}`,
      );
    }
    if (patch.porcTerceraEdad !== undefined) {
      assignments.push(
        `porc_tercera_edad = ${SqlLiteralHelper.toNumber(patch.porcTerceraEdad)}`,
      );
    }
    if (patch.porcDiscapacidad !== undefined) {
      assignments.push(
        `porc_discapacidad = ${SqlLiteralHelper.toNumber(patch.porcDiscapacidad)}`,
      );
    }
    if (patch.tipoIdentificacion !== undefined) {
      assignments.push(
        `tipo_identificacion = ${SqlLiteralHelper.toInt(patch.tipoIdentificacion)}`,
      );
    }
    if (patch.observacionOficina !== undefined) {
      assignments.push(
        `observacion_oficina = ${SqlLiteralHelper.toVarchar(patch.observacionOficina)}`,
      );
    }
    if (patch.celular !== undefined) {
      assignments.push(
        `celular = ${SqlLiteralHelper.toVarchar(patch.celular)}`,
      );
    }
    if (patch.operadora !== undefined) {
      assignments.push(
        `operadora = ${SqlLiteralHelper.toVarchar(patch.operadora)}`,
      );
    }
    if (patch.detalleAcometida !== undefined) {
      assignments.push(
        `detalle_acometida = ${SqlLiteralHelper.toVarchar(patch.detalleAcometida)}`,
      );
    }
    if (patch.usuarioActualizacion !== undefined) {
      assignments.push(
        `usuario_actualizacion = ${SqlLiteralHelper.toVarchar(patch.usuarioActualizacion)}`,
      );
    }
    if (patch.codigoPredioActual !== undefined) {
      assignments.push(
        `codigo_predio_actual = ${SqlLiteralHelper.toVarchar(patch.codigoPredioActual)}`,
      );
    }

    return /*sql*/ `
      UPDATE dbo.AP_ACOMETIDAS
      SET ${assignments.join(', ')}
      WHERE LTRIM(RTRIM(clave_catastral)) = ${SqlLiteralHelper.toVarchar(claveCatastral)};
    `;
  }

  public static buildDeleteQuery(claveCatastral: string): string {
    return /*sql*/ `
      DELETE FROM dbo.AP_ACOMETIDAS
      WHERE LTRIM(RTRIM(clave_catastral)) = ${SqlLiteralHelper.toVarchar(claveCatastral)};
    `;
  }
}
