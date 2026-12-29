import type { LegacyIncomeDataSyncLookup } from '../../../../domain/contracts/legacy-income-data.repository.interface';
import {
  LegacyIncomeData,
  UpdateLegacyIncomeDataPatch,
} from '../../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import {
  INCOME_DATA_SELECT_COLUMNS,
  INCOME_DATA_WRITABLE_COLUMNS,
} from './legacy-income-data-sqlserver2000.queries';
import type { ParameterizedSql } from './sql-literal.helper';

function toNullableDate(iso: string | null): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export class LegacyIncomeDataSQLServer2022Queries {
  private static buildWhere(filter: LegacyIncomeDataFilter): {
    whereClause: string;
    params: unknown[];
  } {
    const conditions: string[] = ['1 = 1'];
    const params: unknown[] = [];

    if (filter.search) {
      const pattern = `%${filter.search.toUpperCase()}%`;
      conditions.push(
        `(UPPER(LTRIM(RTRIM(ISNULL(di.CodCliente_Ingreso, '')))) LIKE ? ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(di.ClaveCatastral, '')))) LIKE ? ` +
          `OR UPPER(ISNULL(di.nombre, '')) LIKE ? ` +
          `OR UPPER(ISNULL(di.Comentario, '')) LIKE ? ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(di.Num_tramite, '')))) LIKE ?)`,
      );
      params.push(pattern, pattern, pattern, pattern, pattern);
    }

    if (filter.codClienteIngreso) {
      conditions.push(`LTRIM(RTRIM(di.CodCliente_Ingreso)) = ?`);
      params.push(filter.codClienteIngreso);
    }

    if (filter.codTituloDatos) {
      conditions.push(`UPPER(LTRIM(RTRIM(di.Cod_Titulo_Datos))) = ?`);
      params.push(filter.codTituloDatos.toUpperCase());
    }

    if (filter.claveCatastral) {
      conditions.push(`LTRIM(RTRIM(ISNULL(di.ClaveCatastral, ''))) = ?`);
      params.push(filter.claveCatastral);
    }

    if (filter.estadoIngreso) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(di.Estado_Ingreso, '')))) = ?`,
      );
      params.push(filter.estadoIngreso.toUpperCase());
    }

    if (filter.tipoDeIngreso) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(di.Tipo_De_Ingreso, '')))) = ?`,
      );
      params.push(filter.tipoDeIngreso.toUpperCase());
    }

    if (filter.fechaIngresoFrom) {
      conditions.push(`di.Fecha_Ingreso >= ?`);
      params.push(toNullableDate(filter.fechaIngresoFrom));
    }

    if (filter.fechaIngresoTo) {
      conditions.push(`di.Fecha_Ingreso <= ?`);
      params.push(toNullableDate(filter.fechaIngresoTo));
    }

    return {
      whereClause: conditions.join(' AND '),
      params,
    };
  }

  public static buildCountQuery(
    filter: LegacyIncomeDataFilter,
  ): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE ${whereClause};
      `,
      params,
    };
  }

  public static buildFindAllQuery(
    filter: LegacyIncomeDataFilter,
  ): ParameterizedSql {
    const { whereClause, params } = this.buildWhere(filter);
    return {
      sql: /*sql*/ `
        SELECT ${INCOME_DATA_SELECT_COLUMNS}
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE ${whereClause}
        ORDER BY di.Fecha_Ingreso DESC, di.Cod_Ingreso DESC
        OFFSET ? ROWS FETCH NEXT ? ROWS ONLY;
      `,
      params: [...params, filter.offset, filter.limit],
    };
  }

  public static buildFindByIdQuery(codIngreso: number): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE di.Cod_Ingreso = ?;
      `,
      params: [codIngreso],
    };
  }

  public static buildFindBySyncIdentityQuery(
    criteria: LegacyIncomeDataSyncLookup,
  ): ParameterizedSql | null {
    const invoiceSeries = criteria.numeroFacturaSerie?.trim();
    if (invoiceSeries) {
      return {
        sql: /*sql*/ `
          SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
          FROM dbo.Datos_ingreso di WITH (NOLOCK)
          WHERE LTRIM(RTRIM(di.CodCliente_Ingreso)) = ?
            AND LTRIM(RTRIM(ISNULL(di.NumeroFacturaSerie, ''))) = ?
          ORDER BY di.Cod_Ingreso DESC;
        `,
        params: [criteria.codClienteIngreso, invoiceSeries],
      };
    }

    const tramite = criteria.numTramite?.trim();
    if (tramite) {
      return {
        sql: /*sql*/ `
          SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
          FROM dbo.Datos_ingreso di WITH (NOLOCK)
          WHERE LTRIM(RTRIM(di.CodCliente_Ingreso)) = ?
            AND UPPER(LTRIM(RTRIM(di.Cod_Titulo_Datos))) = ?
            AND LTRIM(RTRIM(ISNULL(di.Num_tramite, ''))) = ?
          ORDER BY di.Cod_Ingreso DESC;
        `,
        params: [
          criteria.codClienteIngreso,
          criteria.codTituloDatos.toUpperCase(),
          tramite,
        ],
      };
    }

    return null;
  }

  public static buildExistsByIdQuery(codIngreso: number): ParameterizedSql {
    return {
      sql: /*sql*/ `
        SELECT COUNT(*) AS total
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE di.Cod_Ingreso = ?;
      `,
      params: [codIngreso],
    };
  }

  public static buildInsertQuery(
    entity: LegacyIncomeData,
    includeExplicitCodIngreso: boolean,
  ): ParameterizedSql {
    const writableParams: unknown[] = [
      entity.codClienteIngreso,
      entity.codTituloDatos,
      entity.numeroTitulo,
      entity.valorTitulo,
      toNullableDate(entity.fechaIngreso),
      toNullableDate(entity.fechaVencimiento),
      toNullableDate(entity.fechaVencInteres),
      toNullableDate(entity.fechaPago),
      entity.nombreEsp,
      entity.comentario,
      entity.direccion,
      entity.userIngreso,
      entity.userCobro,
      entity.claveCatastral,
      entity.avaluoComercial,
      entity.avaluoCatastral,
      entity.baseImponible,
      entity.estadoIngreso,
      entity.tipoDeIngreso,
      entity.descuentos,
      entity.recargoOld,
      entity.intereses,
      entity.numTramite,
      entity.codAdoquinado,
      entity.cuotaDel,
      entity.nombre,
      entity.recargoReg,
      entity.notificacion,
      entity.citacion,
      entity.comentario1,
      entity.recaudador,
      toNullableDate(entity.fechaEmision),
      entity.claveCatastralAux,
      entity.direccionAux,
      entity.comentario2,
      entity.indicadorReconexion,
      entity.idObraPredio,
      entity.formaDePago,
      entity.iva,
      entity.fechaPagoAux,
      entity.estadoImpresion,
      toNullableDate(entity.fechaImpresion),
      entity.numeroImpresion,
      entity.secuenciaAcometida,
      entity.valorTerceros,
      entity.tipoCliente,
      entity.numeroFacturaSerie,
      entity.numeroSerie,
      entity.numeroFactura,
      entity.autorizacion,
      entity.generadoXml,
      entity.condonacion,
      entity.interesMejoras,
      entity.interesMejorasNc,
      entity.multasMejoras,
      entity.multasMejorasAct,
      entity.numeroXml,
      entity.condonado,
      toNullableDate(entity.fechaFactura),
      toNullableDate(entity.fechaFacturaMultas),
      entity.convenio,
      toNullableDate(entity.fechaCompensacion),
      entity.codIngresoMejoras,
      entity.multaReconexcion,
      entity.tasaBasura,
      entity.tasaBasuraAnterior,
      entity.descuentoTb,
      entity.usuarioUltimaActualizacionTasa,
      entity.tasaBasuraAnteriorOficial,
      entity.saldoFavorClienteOficial,
      entity.saldoFavorEmpresa,
      entity.tasaBMarzo,
      entity.tasaBasuraDespuesConvenio,
    ];

    const columns = includeExplicitCodIngreso
      ? ['Cod_Ingreso', ...INCOME_DATA_WRITABLE_COLUMNS]
      : [...INCOME_DATA_WRITABLE_COLUMNS];
    const params = includeExplicitCodIngreso
      ? [entity.codIngreso, ...writableParams]
      : writableParams;
    const placeholders = columns.map(() => '?').join(', ');

    if (includeExplicitCodIngreso) {
      return {
        sql: /*sql*/ `
          INSERT INTO dbo.Datos_ingreso (${columns.join(', ')})
          VALUES (${placeholders});
        `,
        params,
      };
    }

    return {
      sql: /*sql*/ `
        SET NOCOUNT ON;
        INSERT INTO dbo.Datos_ingreso (${columns.join(', ')})
        VALUES (${placeholders});
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS cod_ingreso;
      `,
      params,
    };
  }

  public static buildUpdateQuery(
    codIngreso: number,
    patch: UpdateLegacyIncomeDataPatch,
  ): ParameterizedSql {
    const assignments: string[] = [];
    const params: unknown[] = [];

    const push = (column: string, value: unknown) => {
      assignments.push(`${column} = ?`);
      params.push(value);
    };

    if (patch.codClienteIngreso !== undefined)
      push('CodCliente_Ingreso', patch.codClienteIngreso);
    if (patch.codTituloDatos !== undefined)
      push('Cod_Titulo_Datos', patch.codTituloDatos);
    if (patch.numeroTitulo !== undefined)
      push('NumeroTitulo', patch.numeroTitulo);
    if (patch.valorTitulo !== undefined)
      push('Valor_Titulo', patch.valorTitulo);
    if (patch.fechaIngreso !== undefined)
      push('Fecha_Ingreso', toNullableDate(patch.fechaIngreso));
    if (patch.fechaVencimiento !== undefined)
      push('Fecha_Vencimiento', toNullableDate(patch.fechaVencimiento));
    if (patch.fechaVencInteres !== undefined)
      push('Fecha_Venc_Interes', toNullableDate(patch.fechaVencInteres));
    if (patch.fechaPago !== undefined)
      push('Fecha_Pago', toNullableDate(patch.fechaPago));
    if (patch.nombreEsp !== undefined) push('Nombre_Esp', patch.nombreEsp);
    if (patch.comentario !== undefined) push('Comentario', patch.comentario);
    if (patch.direccion !== undefined) push('Direccion', patch.direccion);
    if (patch.userIngreso !== undefined)
      push('User_Ingreso', patch.userIngreso);
    if (patch.userCobro !== undefined) push('User_Cobro', patch.userCobro);
    if (patch.claveCatastral !== undefined)
      push('ClaveCatastral', patch.claveCatastral);
    if (patch.avaluoComercial !== undefined)
      push('Avaluo_Comercial', patch.avaluoComercial);
    if (patch.avaluoCatastral !== undefined)
      push('Avaluo_Catastral', patch.avaluoCatastral);
    if (patch.baseImponible !== undefined)
      push('Base_Imponible', patch.baseImponible);
    if (patch.estadoIngreso !== undefined)
      push('Estado_Ingreso', patch.estadoIngreso);
    if (patch.tipoDeIngreso !== undefined)
      push('Tipo_De_Ingreso', patch.tipoDeIngreso);
    if (patch.descuentos !== undefined) push('Descuentos', patch.descuentos);
    if (patch.recargoOld !== undefined) push('Recargo_old', patch.recargoOld);
    if (patch.intereses !== undefined) push('Intereses', patch.intereses);
    if (patch.numTramite !== undefined) push('Num_tramite', patch.numTramite);
    if (patch.codAdoquinado !== undefined)
      push('Cod_Adoquinado', patch.codAdoquinado);
    if (patch.cuotaDel !== undefined) push('Cuota_Del', patch.cuotaDel);
    if (patch.nombre !== undefined) push('nombre', patch.nombre);
    if (patch.recargoReg !== undefined) push('Recargo_REG', patch.recargoReg);
    if (patch.notificacion !== undefined)
      push('Notificacion', patch.notificacion);
    if (patch.citacion !== undefined) push('Citacion', patch.citacion);
    if (patch.comentario1 !== undefined) push('Comentario1', patch.comentario1);
    if (patch.recaudador !== undefined) push('Recaudador', patch.recaudador);
    if (patch.fechaEmision !== undefined)
      push('fechaEmision', toNullableDate(patch.fechaEmision));
    if (patch.claveCatastralAux !== undefined)
      push('ClaveCatastralAux', patch.claveCatastralAux);
    if (patch.direccionAux !== undefined)
      push('direccionAux', patch.direccionAux);
    if (patch.comentario2 !== undefined) push('Comentario2', patch.comentario2);
    if (patch.indicadorReconexion !== undefined)
      push('IndicadorReconexion', patch.indicadorReconexion);
    if (patch.idObraPredio !== undefined)
      push('IdObraPredio', patch.idObraPredio);
    if (patch.formaDePago !== undefined) push('FormaDePago', patch.formaDePago);
    if (patch.iva !== undefined) push('IVA', patch.iva);
    if (patch.fechaPagoAux !== undefined)
      push('FechaPagoAux', patch.fechaPagoAux);
    if (patch.estadoImpresion !== undefined)
      push('EstadoImpresion', patch.estadoImpresion);
    if (patch.fechaImpresion !== undefined)
      push('FechaImpresion', toNullableDate(patch.fechaImpresion));
    if (patch.numeroImpresion !== undefined)
      push('NumeroImpresion', patch.numeroImpresion);
    if (patch.secuenciaAcometida !== undefined)
      push('SecuenciaAcometida', patch.secuenciaAcometida);
    if (patch.valorTerceros !== undefined)
      push('ValorTerceros', patch.valorTerceros);
    if (patch.tipoCliente !== undefined) push('TipoCliente', patch.tipoCliente);
    if (patch.numeroFacturaSerie !== undefined)
      push('NumeroFacturaSerie', patch.numeroFacturaSerie);
    if (patch.numeroSerie !== undefined) push('NumeroSerie', patch.numeroSerie);
    if (patch.numeroFactura !== undefined)
      push('NumeroFactura', patch.numeroFactura);
    if (patch.autorizacion !== undefined)
      push('Autorizacion', patch.autorizacion);
    if (patch.generadoXml !== undefined) push('generadoXML', patch.generadoXml);
    if (patch.condonacion !== undefined) push('condonacion', patch.condonacion);
    if (patch.interesMejoras !== undefined)
      push('interes_mejoras', patch.interesMejoras);
    if (patch.interesMejorasNc !== undefined)
      push('interes_mejoras_nc', patch.interesMejorasNc);
    if (patch.multasMejoras !== undefined)
      push('multas_mejoras', patch.multasMejoras);
    if (patch.multasMejorasAct !== undefined)
      push('multas_mejoras_act', patch.multasMejorasAct);
    if (patch.numeroXml !== undefined) push('numeroxml', patch.numeroXml);
    if (patch.condonado !== undefined) push('condonado', patch.condonado);
    if (patch.fechaFactura !== undefined)
      push('fecha_factura', toNullableDate(patch.fechaFactura));
    if (patch.fechaFacturaMultas !== undefined)
      push('fecha_factura_multas', toNullableDate(patch.fechaFacturaMultas));
    if (patch.convenio !== undefined) push('convenio', patch.convenio);
    if (patch.fechaCompensacion !== undefined)
      push('fecha_compensacion', toNullableDate(patch.fechaCompensacion));
    if (patch.codIngresoMejoras !== undefined)
      push('cod_ingreso_mejoras', patch.codIngresoMejoras);
    if (patch.multaReconexcion !== undefined)
      push('multa_reconexcion', patch.multaReconexcion);
    if (patch.tasaBasura !== undefined) push('tasa_basura', patch.tasaBasura);
    if (patch.tasaBasuraAnterior !== undefined)
      push('tasa_basura_anterior', patch.tasaBasuraAnterior);
    if (patch.descuentoTb !== undefined)
      push('descuento_tb', patch.descuentoTb);
    if (patch.usuarioUltimaActualizacionTasa !== undefined)
      push(
        'usuario_ultima_actualizacion_tasa',
        patch.usuarioUltimaActualizacionTasa,
      );
    if (patch.tasaBasuraAnteriorOficial !== undefined)
      push('tasa_basura_anterior_oficial', patch.tasaBasuraAnteriorOficial);
    if (patch.saldoFavorClienteOficial !== undefined)
      push('saldo_favor_cliente_oficial', patch.saldoFavorClienteOficial);
    if (patch.saldoFavorEmpresa !== undefined)
      push('saldo_favor_empresa', patch.saldoFavorEmpresa);
    if (patch.tasaBMarzo !== undefined) push('tasaB_marzo', patch.tasaBMarzo);
    if (patch.tasaBasuraDespuesConvenio !== undefined)
      push('tasa_basura_despues_convenio', patch.tasaBasuraDespuesConvenio);

    params.push(codIngreso);

    return {
      sql: /*sql*/ `
        UPDATE dbo.Datos_ingreso
        SET ${assignments.join(', ')}
        WHERE Cod_Ingreso = ?;
      `,
      params,
    };
  }

  public static buildDeleteQuery(codIngreso: number): ParameterizedSql {
    return {
      sql: /*sql*/ `
        DELETE FROM dbo.Datos_ingreso
        WHERE Cod_Ingreso = ?;
      `,
      params: [codIngreso],
    };
  }
}
