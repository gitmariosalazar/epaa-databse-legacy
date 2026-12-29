import {
  LegacyCitizen,
  UpdateLegacyCitizenPatch,
} from '../../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { SqlLiteralHelper } from './sql-literal.helper';

export const CITIZEN_SELECT_COLUMNS = /*sql*/ `
  c.CED_IDENT_CIUDADANO,
  c.APELLIDOS_CIUDADANO,
  c.NOMBRES_CIUDADANO,
  c.CANTON,
  c.CIUDAD_DOM_CIUDADANO,
  c.DIRECCION_DOM_CIUDADANO,
  c.TELEFONO_CIUDADANO,
  c.Celular,
  c.EMAIL_CIUDADANO,
  c.FECHA_NAC_CIUDADANO,
  c.ESTADO_CIVIL_CIUDADANO,
  c.PAIS,
  c.VECINO_CIUDADANO,
  c.Borrar_TipoIdentificacion,
  c.Borrar_Usuario,
  c.Bloqueado,
  c.Sexo,
  c.Conyuge,
  c.Fallecido,
  c.NumeroCargasFamiliares,
  c.Profesion,
  c.Celular2,
  c.tipo_identificacion
`;

export class LegacyCitizenSQLServer2000Queries {
  private static buildWhereClause(filter: LegacyCitizenFilter): string {
    const conditions: string[] = ['1 = 1'];

    if (filter.search) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.search.toUpperCase(),
      );
      conditions.push(
        `(UPPER(LTRIM(RTRIM(c.CED_IDENT_CIUDADANO))) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(c.APELLIDOS_CIUDADANO, '')) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(c.NOMBRES_CIUDADANO, '')) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(c.EMAIL_CIUDADANO, '')) LIKE '%${escaped}%')`,
      );
    }

    if (filter.canton) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.canton.toUpperCase(),
      );
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(c.CANTON, '')))) = '${escaped}'`,
      );
    }

    if (filter.ciudad) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.ciudad.toUpperCase(),
      );
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(c.CIUDAD_DOM_CIUDADANO, '')))) = '${escaped}'`,
      );
    }

    if (filter.bloqueado !== undefined) {
      conditions.push(
        `ISNULL(c.Bloqueado, 0) = ${SqlLiteralHelper.toBit(filter.bloqueado)}`,
      );
    }

    if (filter.fallecido !== undefined) {
      conditions.push(
        `ISNULL(c.Fallecido, 0) = ${SqlLiteralHelper.toBit(filter.fallecido)}`,
      );
    }

    return conditions.join(' AND ');
  }

  public static buildCountQuery(filter: LegacyCitizenFilter): string {
    const whereClause = this.buildWhereClause(filter);
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.CIUDADANO c WITH (NOLOCK)
      WHERE ${whereClause};
    `;
  }

  public static buildFindAllQuery(filter: LegacyCitizenFilter): string {
    const whereClause = this.buildWhereClause(filter);
    const topN = Math.trunc(filter.offset + filter.limit);
    const offset = Math.trunc(filter.offset);

    return /*sql*/ `
      SET NOCOUNT ON;
      IF OBJECT_ID('tempdb..#tmp_legacy_citizens_page') IS NOT NULL
        DROP TABLE #tmp_legacy_citizens_page;

      CREATE TABLE #tmp_legacy_citizens_page (
        rn INT IDENTITY(1, 1) PRIMARY KEY,
        ced VARCHAR(30) NOT NULL
      );

      INSERT INTO #tmp_legacy_citizens_page (ced)
      SELECT TOP ${topN} c.CED_IDENT_CIUDADANO
      FROM dbo.CIUDADANO c WITH (NOLOCK)
      WHERE ${whereClause}
      ORDER BY c.APELLIDOS_CIUDADANO ASC, c.NOMBRES_CIUDADANO ASC, c.CED_IDENT_CIUDADANO ASC;

      SELECT ${CITIZEN_SELECT_COLUMNS}
      FROM #tmp_legacy_citizens_page p
      INNER JOIN dbo.CIUDADANO c WITH (NOLOCK)
        ON c.CED_IDENT_CIUDADANO = p.ced
      WHERE p.rn > ${offset}
      ORDER BY p.rn ASC;

      DROP TABLE #tmp_legacy_citizens_page;
    `;
  }

  public static buildFindByIdQuery(cedula: string): string {
    const escaped = SqlLiteralHelper.toVarchar(cedula);
    return /*sql*/ `
      SELECT TOP 1 ${CITIZEN_SELECT_COLUMNS}
      FROM dbo.CIUDADANO c WITH (NOLOCK)
      WHERE LTRIM(RTRIM(c.CED_IDENT_CIUDADANO)) = ${escaped};
    `;
  }

  public static buildExistsByIdQuery(cedula: string): string {
    const escaped = SqlLiteralHelper.toVarchar(cedula);
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.CIUDADANO c WITH (NOLOCK)
      WHERE LTRIM(RTRIM(c.CED_IDENT_CIUDADANO)) = ${escaped};
    `;
  }

  public static buildInsertQuery(citizen: LegacyCitizen): string {
    return /*sql*/ `
      INSERT INTO dbo.CIUDADANO (
        CED_IDENT_CIUDADANO,
        APELLIDOS_CIUDADANO,
        NOMBRES_CIUDADANO,
        CANTON,
        CIUDAD_DOM_CIUDADANO,
        DIRECCION_DOM_CIUDADANO,
        TELEFONO_CIUDADANO,
        Celular,
        EMAIL_CIUDADANO,
        FECHA_NAC_CIUDADANO,
        ESTADO_CIVIL_CIUDADANO,
        PAIS,
        VECINO_CIUDADANO,
        Borrar_TipoIdentificacion,
        Borrar_Usuario,
        Bloqueado,
        Sexo,
        Conyuge,
        Fallecido,
        NumeroCargasFamiliares,
        Profesion,
        Celular2,
        tipo_identificacion
      )
      VALUES (
        ${SqlLiteralHelper.toVarchar(citizen.cedula)},
        ${SqlLiteralHelper.toVarchar(citizen.apellidos)},
        ${SqlLiteralHelper.toVarchar(citizen.nombres)},
        ${SqlLiteralHelper.toVarchar(citizen.canton)},
        ${SqlLiteralHelper.toVarchar(citizen.ciudadDomicilio)},
        ${SqlLiteralHelper.toVarchar(citizen.direccionDomicilio)},
        ${SqlLiteralHelper.toVarchar(citizen.telefono)},
        ${SqlLiteralHelper.toVarchar(citizen.celular)},
        ${SqlLiteralHelper.toVarchar(citizen.email)},
        ${SqlLiteralHelper.toDateTime(citizen.fechaNacimiento)},
        ${SqlLiteralHelper.toVarchar(citizen.estadoCivil)},
        ${SqlLiteralHelper.toVarchar(citizen.pais)},
        ${SqlLiteralHelper.toVarchar(citizen.vecino)},
        ${SqlLiteralHelper.toVarchar(citizen.borrarTipoIdentificacion)},
        ${SqlLiteralHelper.toVarchar(citizen.borrarUsuario)},
        ${SqlLiteralHelper.toBit(citizen.bloqueado)},
        ${SqlLiteralHelper.toVarchar(citizen.sexo)},
        ${SqlLiteralHelper.toVarchar(citizen.conyuge)},
        ${SqlLiteralHelper.toBit(citizen.fallecido)},
        ${SqlLiteralHelper.toInt(citizen.numeroCargasFamiliares)},
        ${SqlLiteralHelper.toVarchar(citizen.profesion)},
        ${SqlLiteralHelper.toVarchar(citizen.celular2)},
        ${SqlLiteralHelper.toVarchar(citizen.tipoIdentificacion)}
      );
    `;
  }

  public static buildUpdateQuery(
    cedula: string,
    patch: UpdateLegacyCitizenPatch,
  ): string {
    const assignments: string[] = [];

    if (patch.apellidos !== undefined) {
      assignments.push(
        `APELLIDOS_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.apellidos)}`,
      );
    }
    if (patch.nombres !== undefined) {
      assignments.push(
        `NOMBRES_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.nombres)}`,
      );
    }
    if (patch.canton !== undefined) {
      assignments.push(`CANTON = ${SqlLiteralHelper.toVarchar(patch.canton)}`);
    }
    if (patch.ciudadDomicilio !== undefined) {
      assignments.push(
        `CIUDAD_DOM_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.ciudadDomicilio)}`,
      );
    }
    if (patch.direccionDomicilio !== undefined) {
      assignments.push(
        `DIRECCION_DOM_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.direccionDomicilio)}`,
      );
    }
    if (patch.telefono !== undefined) {
      assignments.push(
        `TELEFONO_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.telefono)}`,
      );
    }
    if (patch.celular !== undefined) {
      assignments.push(
        `Celular = ${SqlLiteralHelper.toVarchar(patch.celular)}`,
      );
    }
    if (patch.email !== undefined) {
      assignments.push(
        `EMAIL_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.email)}`,
      );
    }
    if (patch.fechaNacimiento !== undefined) {
      assignments.push(
        `FECHA_NAC_CIUDADANO = ${SqlLiteralHelper.toDateTime(patch.fechaNacimiento)}`,
      );
    }
    if (patch.estadoCivil !== undefined) {
      assignments.push(
        `ESTADO_CIVIL_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.estadoCivil)}`,
      );
    }
    if (patch.pais !== undefined) {
      assignments.push(`PAIS = ${SqlLiteralHelper.toVarchar(patch.pais)}`);
    }
    if (patch.vecino !== undefined) {
      assignments.push(
        `VECINO_CIUDADANO = ${SqlLiteralHelper.toVarchar(patch.vecino)}`,
      );
    }
    if (patch.borrarTipoIdentificacion !== undefined) {
      assignments.push(
        `Borrar_TipoIdentificacion = ${SqlLiteralHelper.toVarchar(patch.borrarTipoIdentificacion)}`,
      );
    }
    if (patch.borrarUsuario !== undefined) {
      assignments.push(
        `Borrar_Usuario = ${SqlLiteralHelper.toVarchar(patch.borrarUsuario)}`,
      );
    }
    if (patch.bloqueado !== undefined) {
      assignments.push(
        `Bloqueado = ${SqlLiteralHelper.toBit(patch.bloqueado)}`,
      );
    }
    if (patch.sexo !== undefined) {
      assignments.push(`Sexo = ${SqlLiteralHelper.toVarchar(patch.sexo)}`);
    }
    if (patch.conyuge !== undefined) {
      assignments.push(
        `Conyuge = ${SqlLiteralHelper.toVarchar(patch.conyuge)}`,
      );
    }
    if (patch.fallecido !== undefined) {
      assignments.push(
        `Fallecido = ${SqlLiteralHelper.toBit(patch.fallecido)}`,
      );
    }
    if (patch.numeroCargasFamiliares !== undefined) {
      assignments.push(
        `NumeroCargasFamiliares = ${SqlLiteralHelper.toInt(patch.numeroCargasFamiliares)}`,
      );
    }
    if (patch.profesion !== undefined) {
      assignments.push(
        `Profesion = ${SqlLiteralHelper.toVarchar(patch.profesion)}`,
      );
    }
    if (patch.celular2 !== undefined) {
      assignments.push(
        `Celular2 = ${SqlLiteralHelper.toVarchar(patch.celular2)}`,
      );
    }
    if (patch.tipoIdentificacion !== undefined) {
      assignments.push(
        `tipo_identificacion = ${SqlLiteralHelper.toVarchar(patch.tipoIdentificacion)}`,
      );
    }

    return /*sql*/ `
      UPDATE dbo.CIUDADANO
      SET ${assignments.join(', ')}
      WHERE LTRIM(RTRIM(CED_IDENT_CIUDADANO)) = ${SqlLiteralHelper.toVarchar(cedula)};
    `;
  }

  public static buildDeleteQuery(cedula: string): string {
    return /*sql*/ `
      DELETE FROM dbo.CIUDADANO
      WHERE LTRIM(RTRIM(CED_IDENT_CIUDADANO)) = ${SqlLiteralHelper.toVarchar(cedula)};
    `;
  }
}
