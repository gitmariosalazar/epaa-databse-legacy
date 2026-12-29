import {
  LegacyCitizen,
  UpdateLegacyCitizenPatch,
} from '../../../../domain/entities/legacy-citizen.entity';
import { LegacyCitizenFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { CITIZEN_SELECT_COLUMNS } from './legacy-citizen-sqlserver2000.queries';
import type { ParameterizedSql } from './sql-literal.helper';

function toNullableDate(iso: string | null): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export class LegacyCitizenSQLServer2022Queries {
  private static buildWhere(filter: LegacyCitizenFilter): {
    whereClause: string;
    params: unknown[];
  } {
    const conditions: string[] = ['1 = 1'];
    const params: unknown[] = [];

    if (filter.search) {
      const pattern = `%${filter.search.toUpperCase()}%`;
      conditions.push(
        `(UPPER(LTRIM(RTRIM(c.CED_IDENT_CIUDADANO))) LIKE ? ` +
          `OR UPPER(ISNULL(c.APELLIDOS_CIUDADANO, '')) LIKE ? ` +
          `OR UPPER(ISNULL(c.NOMBRES_CIUDADANO, '')) LIKE ? ` +
          `OR UPPER(ISNULL(c.EMAIL_CIUDADANO, '')) LIKE ?)`,
      );
      params.push(pattern, pattern, pattern, pattern);
    }

    if (filter.canton) {
      conditions.push(`UPPER(LTRIM(RTRIM(ISNULL(c.CANTON, '')))) = ?`);
      params.push(filter.canton.toUpperCase());
    }

    if (filter.ciudad) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(c.CIUDAD_DOM_CIUDADANO, '')))) = ?`,
      );
      params.push(filter.ciudad.toUpperCase());
    }

    if (filter.bloqueado !== undefined) {
      conditions.push(`ISNULL(c.Bloqueado, 0) = ?`);
      params.push(filter.bloqueado ? 1 : 0);
    }

    if (filter.fallecido !== undefined) {
      conditions.push(`ISNULL(c.Fallecido, 0) = ?`);
      params.push(filter.fallecido ? 1 : 0);
    }

    return {
      whereClause: conditions.join(' AND '),
      params,
    };
  }

  public static buildCountQuery(filter: LegacyCitizenFilter): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.CIUDADANO c WITH (NOLOCK)
        WHERE ${whereClause};
      `,
      params,
    };
  }

  public static buildFindAllQuery(
    filter: LegacyCitizenFilter,
  ): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT ${CITIZEN_SELECT_COLUMNS}
        FROM dbo.CIUDADANO c WITH (NOLOCK)
        WHERE ${whereClause}
        ORDER BY c.APELLIDOS_CIUDADANO ASC, c.NOMBRES_CIUDADANO ASC, c.CED_IDENT_CIUDADANO ASC
        OFFSET ? ROWS FETCH NEXT ? ROWS ONLY;
      `,
      params: [...params, filter.offset, filter.limit],
    };
  }

  public static buildFindByIdQuery(cedula: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT TOP 1 ${CITIZEN_SELECT_COLUMNS}
        FROM dbo.CIUDADANO c WITH (NOLOCK)
        WHERE LTRIM(RTRIM(c.CED_IDENT_CIUDADANO)) = ?;
      `,
      params: [cedula],
    };
  }

  public static buildExistsByIdQuery(cedula: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.CIUDADANO c WITH (NOLOCK)
        WHERE LTRIM(RTRIM(c.CED_IDENT_CIUDADANO)) = ?;
      `,
      params: [cedula],
    };
  }

  public static buildInsertQuery(citizen: LegacyCitizen): ParameterizedSql {
    return {
      sql: /*sql*/ `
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
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
      `,
      params: [
        citizen.cedula,
        citizen.apellidos,
        citizen.nombres,
        citizen.canton,
        citizen.ciudadDomicilio,
        citizen.direccionDomicilio,
        citizen.telefono,
        citizen.celular,
        citizen.email,
        toNullableDate(citizen.fechaNacimiento),
        citizen.estadoCivil,
        citizen.pais,
        citizen.vecino,
        citizen.borrarTipoIdentificacion,
        citizen.borrarUsuario,
        citizen.bloqueado ? 1 : 0,
        citizen.sexo,
        citizen.conyuge,
        citizen.fallecido ? 1 : 0,
        citizen.numeroCargasFamiliares,
        citizen.profesion,
        citizen.celular2,
        citizen.tipoIdentificacion,
      ],
    };
  }

  public static buildUpdateQuery(
    cedula: string,
    patch: UpdateLegacyCitizenPatch,
  ): ParameterizedSql {
    const assignments: string[] = [];
    const params: unknown[] = [];

    const push = (column: string, value: unknown) => {
      assignments.push(`${column} = ?`);
      params.push(value);
    };

    if (patch.apellidos !== undefined)
      push('APELLIDOS_CIUDADANO', patch.apellidos);
    if (patch.nombres !== undefined) push('NOMBRES_CIUDADANO', patch.nombres);
    if (patch.canton !== undefined) push('CANTON', patch.canton);
    if (patch.ciudadDomicilio !== undefined)
      push('CIUDAD_DOM_CIUDADANO', patch.ciudadDomicilio);
    if (patch.direccionDomicilio !== undefined)
      push('DIRECCION_DOM_CIUDADANO', patch.direccionDomicilio);
    if (patch.telefono !== undefined)
      push('TELEFONO_CIUDADANO', patch.telefono);
    if (patch.celular !== undefined) push('Celular', patch.celular);
    if (patch.email !== undefined) push('EMAIL_CIUDADANO', patch.email);
    if (patch.fechaNacimiento !== undefined)
      push('FECHA_NAC_CIUDADANO', toNullableDate(patch.fechaNacimiento));
    if (patch.estadoCivil !== undefined)
      push('ESTADO_CIVIL_CIUDADANO', patch.estadoCivil);
    if (patch.pais !== undefined) push('PAIS', patch.pais);
    if (patch.vecino !== undefined) push('VECINO_CIUDADANO', patch.vecino);
    if (patch.borrarTipoIdentificacion !== undefined)
      push('Borrar_TipoIdentificacion', patch.borrarTipoIdentificacion);
    if (patch.borrarUsuario !== undefined)
      push('Borrar_Usuario', patch.borrarUsuario);
    if (patch.bloqueado !== undefined)
      push('Bloqueado', patch.bloqueado ? 1 : 0);
    if (patch.sexo !== undefined) push('Sexo', patch.sexo);
    if (patch.conyuge !== undefined) push('Conyuge', patch.conyuge);
    if (patch.fallecido !== undefined)
      push('Fallecido', patch.fallecido ? 1 : 0);
    if (patch.numeroCargasFamiliares !== undefined)
      push('NumeroCargasFamiliares', patch.numeroCargasFamiliares);
    if (patch.profesion !== undefined) push('Profesion', patch.profesion);
    if (patch.celular2 !== undefined) push('Celular2', patch.celular2);
    if (patch.tipoIdentificacion !== undefined)
      push('tipo_identificacion', patch.tipoIdentificacion);

    params.push(cedula);

    return {
      sql: /*sql*/ `
        UPDATE dbo.CIUDADANO
        SET ${assignments.join(', ')}
        WHERE LTRIM(RTRIM(CED_IDENT_CIUDADANO)) = ?;
      `,
      params,
    };
  }

  public static buildDeleteQuery(cedula: string): ParameterizedSql {
    return {
      sql: /*sql*/ `
        DELETE FROM dbo.CIUDADANO
        WHERE LTRIM(RTRIM(CED_IDENT_CIUDADANO)) = ?;
      `,
      params: [cedula],
    };
  }
}
