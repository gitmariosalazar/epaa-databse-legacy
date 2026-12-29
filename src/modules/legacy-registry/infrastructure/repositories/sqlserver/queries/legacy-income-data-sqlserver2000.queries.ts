import type { LegacyIncomeDataSyncLookup } from '../../../../domain/contracts/legacy-income-data.repository.interface';
import {
  LegacyIncomeData,
  UpdateLegacyIncomeDataPatch,
} from '../../../../domain/entities/legacy-income-data.entity';
import { LegacyIncomeDataFilter } from '../../../../domain/value-objects/pagination-filter.vo';
import { SqlLiteralHelper } from './sql-literal.helper';

export const INCOME_DATA_SELECT_COLUMNS = /*sql*/ `
  di.Cod_Ingreso,
  di.CodCliente_Ingreso,
  di.Cod_Titulo_Datos,
  di.NumeroTitulo,
  di.Valor_Titulo,
  di.Fecha_Ingreso,
  di.Fecha_Vencimiento,
  di.Fecha_Venc_Interes,
  di.Fecha_Pago,
  di.Nombre_Esp,
  di.Comentario,
  di.Direccion,
  di.User_Ingreso,
  di.User_Cobro,
  di.ClaveCatastral,
  di.Avaluo_Comercial,
  di.Avaluo_Catastral,
  di.Base_Imponible,
  di.Estado_Ingreso,
  di.Tipo_De_Ingreso,
  di.Descuentos,
  di.Recargo_old,
  di.Intereses,
  di.Num_tramite,
  di.Cod_Adoquinado,
  di.Cuota_Del,
  di.nombre,
  di.Recargo_REG,
  di.Notificacion,
  di.Citacion,
  di.Comentario1,
  di.Recaudador,
  di.fechaEmision,
  di.ClaveCatastralAux,
  di.direccionAux,
  di.Comentario2,
  di.IndicadorReconexion,
  di.IdObraPredio,
  di.FormaDePago,
  di.IVA,
  di.FechaPagoAux,
  di.EstadoImpresion,
  di.FechaImpresion,
  di.NumeroImpresion,
  di.SecuenciaAcometida,
  di.ValorTerceros,
  di.TipoCliente,
  di.NumeroFacturaSerie,
  di.NumeroSerie,
  di.NumeroFactura,
  di.Autorizacion,
  di.generadoXML,
  di.condonacion,
  di.interes_mejoras,
  di.interes_mejoras_nc,
  di.multas_mejoras,
  di.multas_mejoras_act,
  di.numeroxml,
  di.condonado,
  di.fecha_factura,
  di.fecha_factura_multas,
  di.convenio,
  di.fecha_compensacion,
  di.cod_ingreso_mejoras,
  di.multa_reconexcion,
  di.Recargo,
  di.tasa_basura,
  di.tasa_basura_anterior,
  di.descuento_tb,
  di.usuario_ultima_actualizacion_tasa,
  di.tasa_basura_anterior_oficial,
  di.saldo_favor_cliente_oficial,
  di.saldo_favor_empresa,
  di.tasaB_marzo,
  di.tasa_basura_despues_convenio
`;

/** 73 columnas escribibles (excluye PK `Cod_Ingreso` y columna computada `Recargo`). */
export const INCOME_DATA_WRITABLE_COLUMNS: ReadonlyArray<string> = [
  'CodCliente_Ingreso',
  'Cod_Titulo_Datos',
  'NumeroTitulo',
  'Valor_Titulo',
  'Fecha_Ingreso',
  'Fecha_Vencimiento',
  'Fecha_Venc_Interes',
  'Fecha_Pago',
  'Nombre_Esp',
  'Comentario',
  'Direccion',
  'User_Ingreso',
  'User_Cobro',
  'ClaveCatastral',
  'Avaluo_Comercial',
  'Avaluo_Catastral',
  'Base_Imponible',
  'Estado_Ingreso',
  'Tipo_De_Ingreso',
  'Descuentos',
  'Recargo_old',
  'Intereses',
  'Num_tramite',
  'Cod_Adoquinado',
  'Cuota_Del',
  'nombre',
  'Recargo_REG',
  'Notificacion',
  'Citacion',
  'Comentario1',
  'Recaudador',
  'fechaEmision',
  'ClaveCatastralAux',
  'direccionAux',
  'Comentario2',
  'IndicadorReconexion',
  'IdObraPredio',
  'FormaDePago',
  'IVA',
  'FechaPagoAux',
  'EstadoImpresion',
  'FechaImpresion',
  'NumeroImpresion',
  'SecuenciaAcometida',
  'ValorTerceros',
  'TipoCliente',
  'NumeroFacturaSerie',
  'NumeroSerie',
  'NumeroFactura',
  'Autorizacion',
  'generadoXML',
  'condonacion',
  'interes_mejoras',
  'interes_mejoras_nc',
  'multas_mejoras',
  'multas_mejoras_act',
  'numeroxml',
  'condonado',
  'fecha_factura',
  'fecha_factura_multas',
  'convenio',
  'fecha_compensacion',
  'cod_ingreso_mejoras',
  'multa_reconexcion',
  'tasa_basura',
  'tasa_basura_anterior',
  'descuento_tb',
  'usuario_ultima_actualizacion_tasa',
  'tasa_basura_anterior_oficial',
  'saldo_favor_cliente_oficial',
  'saldo_favor_empresa',
  'tasaB_marzo',
  'tasa_basura_despues_convenio',
];

export class LegacyIncomeDataSQLServer2000Queries {
  private static buildWhereClause(filter: LegacyIncomeDataFilter): string {
    const conditions: string[] = ['1 = 1'];

    if (filter.search) {
      const escaped = SqlLiteralHelper.escapeString(
        filter.search.toUpperCase(),
      );
      conditions.push(
        `(UPPER(LTRIM(RTRIM(ISNULL(di.CodCliente_Ingreso, '')))) LIKE '%${escaped}%' ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(di.ClaveCatastral, '')))) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(di.nombre, '')) LIKE '%${escaped}%' ` +
          `OR UPPER(ISNULL(di.Comentario, '')) LIKE '%${escaped}%' ` +
          `OR UPPER(LTRIM(RTRIM(ISNULL(di.Num_tramite, '')))) LIKE '%${escaped}%')`,
      );
    }

    if (filter.codClienteIngreso) {
      conditions.push(
        `LTRIM(RTRIM(di.CodCliente_Ingreso)) = ${SqlLiteralHelper.toVarchar(filter.codClienteIngreso)}`,
      );
    }

    if (filter.codTituloDatos) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(di.Cod_Titulo_Datos))) = ${SqlLiteralHelper.toVarchar(filter.codTituloDatos.toUpperCase())}`,
      );
    }

    if (filter.claveCatastral) {
      conditions.push(
        `LTRIM(RTRIM(ISNULL(di.ClaveCatastral, ''))) = ${SqlLiteralHelper.toVarchar(filter.claveCatastral)}`,
      );
    }

    if (filter.estadoIngreso) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(di.Estado_Ingreso, '')))) = ${SqlLiteralHelper.toVarchar(filter.estadoIngreso.toUpperCase())}`,
      );
    }

    if (filter.tipoDeIngreso) {
      conditions.push(
        `UPPER(LTRIM(RTRIM(ISNULL(di.Tipo_De_Ingreso, '')))) = ${SqlLiteralHelper.toVarchar(filter.tipoDeIngreso.toUpperCase())}`,
      );
    }

    if (filter.fechaIngresoFrom) {
      conditions.push(
        `di.Fecha_Ingreso >= ${SqlLiteralHelper.toDateTime(filter.fechaIngresoFrom)}`,
      );
    }

    if (filter.fechaIngresoTo) {
      conditions.push(
        `di.Fecha_Ingreso <= ${SqlLiteralHelper.toDateTime(filter.fechaIngresoTo)}`,
      );
    }

    return conditions.join(' AND ');
  }

  public static buildCheckIdentityQuery(): string {
    return /*sql*/ `
      SELECT COLUMNPROPERTY(OBJECT_ID('dbo.Datos_ingreso'), 'Cod_Ingreso', 'IsIdentity') AS is_identity;
    `;
  }

  public static buildNextIdQuery(): string {
    return /*sql*/ `
      SELECT ISNULL(MAX(Cod_Ingreso), 0) + 1 AS cod_ingreso
      FROM dbo.Datos_ingreso WITH (UPDLOCK, HOLDLOCK);
    `;
  }

  public static buildCountQuery(filter: LegacyIncomeDataFilter): string {
    const whereClause = this.buildWhereClause(filter);
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.Datos_ingreso di WITH (NOLOCK)
      WHERE ${whereClause};
    `;
  }

  public static buildFindAllQuery(filter: LegacyIncomeDataFilter): string {
    const whereClause = this.buildWhereClause(filter);
    const topN = Math.trunc(filter.offset + filter.limit);
    const offset = Math.trunc(filter.offset);

    return /*sql*/ `
      SET NOCOUNT ON;
      IF OBJECT_ID('tempdb..#tmp_legacy_income_page') IS NOT NULL
        DROP TABLE #tmp_legacy_income_page;

      CREATE TABLE #tmp_legacy_income_page (
        rn INT IDENTITY(1, 1) PRIMARY KEY,
        cod_ingreso INT NOT NULL
      );

      INSERT INTO #tmp_legacy_income_page (cod_ingreso)
      SELECT TOP ${topN} di.Cod_Ingreso
      FROM dbo.Datos_ingreso di WITH (NOLOCK)
      WHERE ${whereClause}
      ORDER BY di.Fecha_Ingreso DESC, di.Cod_Ingreso DESC;

      SELECT ${INCOME_DATA_SELECT_COLUMNS}
      FROM #tmp_legacy_income_page p
      INNER JOIN dbo.Datos_ingreso di WITH (NOLOCK)
        ON di.Cod_Ingreso = p.cod_ingreso
      WHERE p.rn > ${offset}
      ORDER BY p.rn ASC;

      DROP TABLE #tmp_legacy_income_page;
    `;
  }

  public static buildFindByIdQuery(codIngreso: number): string {
    return /*sql*/ `
      SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
      FROM dbo.Datos_ingreso di WITH (NOLOCK)
      WHERE di.Cod_Ingreso = ${SqlLiteralHelper.toInt(codIngreso)};
    `;
  }

  public static buildFindBySyncIdentityQuery(
    criteria: LegacyIncomeDataSyncLookup,
  ): string | null {
    const clientClause = `LTRIM(RTRIM(di.CodCliente_Ingreso)) = ${SqlLiteralHelper.toVarchar(criteria.codClienteIngreso)}`;
    const invoiceSeries = criteria.numeroFacturaSerie?.trim();
    if (invoiceSeries) {
      return /*sql*/ `
        SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE ${clientClause}
          AND LTRIM(RTRIM(ISNULL(di.NumeroFacturaSerie, ''))) = ${SqlLiteralHelper.toVarchar(invoiceSeries)}
        ORDER BY di.Cod_Ingreso DESC;
      `;
    }

    const tramite = criteria.numTramite?.trim();
    if (tramite) {
      return /*sql*/ `
        SELECT TOP 1 ${INCOME_DATA_SELECT_COLUMNS}
        FROM dbo.Datos_ingreso di WITH (NOLOCK)
        WHERE ${clientClause}
          AND UPPER(LTRIM(RTRIM(di.Cod_Titulo_Datos))) = ${SqlLiteralHelper.toVarchar(criteria.codTituloDatos.toUpperCase())}
          AND LTRIM(RTRIM(ISNULL(di.Num_tramite, ''))) = ${SqlLiteralHelper.toVarchar(tramite)}
        ORDER BY di.Cod_Ingreso DESC;
      `;
    }

    return null;
  }

  public static buildExistsByIdQuery(codIngreso: number): string {
    return /*sql*/ `
      SELECT COUNT(*) AS total
      FROM dbo.Datos_ingreso di WITH (NOLOCK)
      WHERE di.Cod_Ingreso = ${SqlLiteralHelper.toInt(codIngreso)};
    `;
  }

  public static buildInsertQuery(
    entity: LegacyIncomeData,
    includeExplicitCodIngreso: boolean,
  ): string {
    const writableValues: string[] = [
      SqlLiteralHelper.toVarchar(entity.codClienteIngreso),
      SqlLiteralHelper.toVarchar(entity.codTituloDatos),
      SqlLiteralHelper.toInt(entity.numeroTitulo),
      SqlLiteralHelper.toNumber(entity.valorTitulo),
      SqlLiteralHelper.toDateTime(entity.fechaIngreso),
      SqlLiteralHelper.toDateTime(entity.fechaVencimiento),
      SqlLiteralHelper.toDateTime(entity.fechaVencInteres),
      SqlLiteralHelper.toDateTime(entity.fechaPago),
      SqlLiteralHelper.toVarchar(entity.nombreEsp),
      SqlLiteralHelper.toVarchar(entity.comentario),
      SqlLiteralHelper.toVarchar(entity.direccion),
      SqlLiteralHelper.toVarchar(entity.userIngreso),
      SqlLiteralHelper.toVarchar(entity.userCobro),
      SqlLiteralHelper.toVarchar(entity.claveCatastral),
      SqlLiteralHelper.toNumber(entity.avaluoComercial),
      SqlLiteralHelper.toNumber(entity.avaluoCatastral),
      SqlLiteralHelper.toNumber(entity.baseImponible),
      SqlLiteralHelper.toVarchar(entity.estadoIngreso),
      SqlLiteralHelper.toVarchar(entity.tipoDeIngreso),
      SqlLiteralHelper.toNumber(entity.descuentos),
      SqlLiteralHelper.toNumber(entity.recargoOld),
      SqlLiteralHelper.toNumber(entity.intereses),
      SqlLiteralHelper.toVarchar(entity.numTramite),
      SqlLiteralHelper.toVarchar(entity.codAdoquinado),
      SqlLiteralHelper.toInt(entity.cuotaDel),
      SqlLiteralHelper.toVarchar(entity.nombre),
      SqlLiteralHelper.toNumber(entity.recargoReg),
      SqlLiteralHelper.toInt(entity.notificacion),
      SqlLiteralHelper.toInt(entity.citacion),
      SqlLiteralHelper.toVarchar(entity.comentario1),
      SqlLiteralHelper.toVarchar(entity.recaudador),
      SqlLiteralHelper.toDateTime(entity.fechaEmision),
      SqlLiteralHelper.toVarchar(entity.claveCatastralAux),
      SqlLiteralHelper.toVarchar(entity.direccionAux),
      SqlLiteralHelper.toVarchar(entity.comentario2),
      SqlLiteralHelper.toInt(entity.indicadorReconexion),
      SqlLiteralHelper.toInt(entity.idObraPredio),
      SqlLiteralHelper.toVarchar(entity.formaDePago),
      SqlLiteralHelper.toNumber(entity.iva),
      SqlLiteralHelper.toVarchar(entity.fechaPagoAux),
      SqlLiteralHelper.toInt(entity.estadoImpresion),
      SqlLiteralHelper.toDateTime(entity.fechaImpresion),
      SqlLiteralHelper.toInt(entity.numeroImpresion),
      SqlLiteralHelper.toInt(entity.secuenciaAcometida),
      SqlLiteralHelper.toNumber(entity.valorTerceros),
      SqlLiteralHelper.toInt(entity.tipoCliente),
      SqlLiteralHelper.toVarchar(entity.numeroFacturaSerie),
      SqlLiteralHelper.toVarchar(entity.numeroSerie),
      SqlLiteralHelper.toVarchar(entity.numeroFactura),
      SqlLiteralHelper.toVarchar(entity.autorizacion),
      SqlLiteralHelper.toVarchar(entity.generadoXml),
      SqlLiteralHelper.toNumber(entity.condonacion),
      SqlLiteralHelper.toNumber(entity.interesMejoras),
      SqlLiteralHelper.toNumber(entity.interesMejorasNc),
      SqlLiteralHelper.toNumber(entity.multasMejoras),
      SqlLiteralHelper.toNumber(entity.multasMejorasAct),
      SqlLiteralHelper.toVarchar(entity.numeroXml),
      SqlLiteralHelper.toVarchar(entity.condonado),
      SqlLiteralHelper.toDateTime(entity.fechaFactura),
      SqlLiteralHelper.toDateTime(entity.fechaFacturaMultas),
      SqlLiteralHelper.toVarchar(entity.convenio),
      SqlLiteralHelper.toDateTime(entity.fechaCompensacion),
      SqlLiteralHelper.toVarchar(entity.codIngresoMejoras),
      SqlLiteralHelper.toNumber(entity.multaReconexcion),
      SqlLiteralHelper.toNumber(entity.tasaBasura),
      SqlLiteralHelper.toNumber(entity.tasaBasuraAnterior),
      SqlLiteralHelper.toNumber(entity.descuentoTb),
      SqlLiteralHelper.toVarchar(entity.usuarioUltimaActualizacionTasa),
      SqlLiteralHelper.toNumber(entity.tasaBasuraAnteriorOficial),
      SqlLiteralHelper.toNumber(entity.saldoFavorClienteOficial),
      SqlLiteralHelper.toNumber(entity.saldoFavorEmpresa),
      SqlLiteralHelper.toNumber(entity.tasaBMarzo),
      SqlLiteralHelper.toNumber(entity.tasaBasuraDespuesConvenio),
    ];

    const columns = includeExplicitCodIngreso
      ? ['Cod_Ingreso', ...INCOME_DATA_WRITABLE_COLUMNS]
      : [...INCOME_DATA_WRITABLE_COLUMNS];
    const values = includeExplicitCodIngreso
      ? [SqlLiteralHelper.toInt(entity.codIngreso), ...writableValues]
      : writableValues;

    if (includeExplicitCodIngreso) {
      return /*sql*/ `
        INSERT INTO dbo.Datos_ingreso (${columns.join(', ')})
        VALUES (${values.join(', ')});
      `;
    }

    return /*sql*/ `
      SET NOCOUNT ON;
      INSERT INTO dbo.Datos_ingreso (${columns.join(', ')})
      VALUES (${values.join(', ')});
      SELECT CAST(SCOPE_IDENTITY() AS INT) AS cod_ingreso;
    `;
  }

  public static buildUpdateQuery(
    codIngreso: number,
    patch: UpdateLegacyIncomeDataPatch,
  ): string {
    const assignments: string[] = [];

    const addVarchar = (col: string, val: string | null | undefined) => {
      if (val !== undefined) {
        assignments.push(`${col} = ${SqlLiteralHelper.toVarchar(val)}`);
      }
    };
    const addInt = (col: string, val: number | null | undefined) => {
      if (val !== undefined) {
        assignments.push(`${col} = ${SqlLiteralHelper.toInt(val)}`);
      }
    };
    const addNumber = (col: string, val: number | null | undefined) => {
      if (val !== undefined) {
        assignments.push(`${col} = ${SqlLiteralHelper.toNumber(val)}`);
      }
    };
    const addDateTime = (col: string, val: string | null | undefined) => {
      if (val !== undefined) {
        assignments.push(`${col} = ${SqlLiteralHelper.toDateTime(val)}`);
      }
    };

    addVarchar('CodCliente_Ingreso', patch.codClienteIngreso);
    addVarchar('Cod_Titulo_Datos', patch.codTituloDatos);
    addInt('NumeroTitulo', patch.numeroTitulo);
    addNumber('Valor_Titulo', patch.valorTitulo);
    addDateTime('Fecha_Ingreso', patch.fechaIngreso);
    addDateTime('Fecha_Vencimiento', patch.fechaVencimiento);
    addDateTime('Fecha_Venc_Interes', patch.fechaVencInteres);
    addDateTime('Fecha_Pago', patch.fechaPago);
    addVarchar('Nombre_Esp', patch.nombreEsp);
    addVarchar('Comentario', patch.comentario);
    addVarchar('Direccion', patch.direccion);
    addVarchar('User_Ingreso', patch.userIngreso);
    addVarchar('User_Cobro', patch.userCobro);
    addVarchar('ClaveCatastral', patch.claveCatastral);
    addNumber('Avaluo_Comercial', patch.avaluoComercial);
    addNumber('Avaluo_Catastral', patch.avaluoCatastral);
    addNumber('Base_Imponible', patch.baseImponible);
    addVarchar('Estado_Ingreso', patch.estadoIngreso);
    addVarchar('Tipo_De_Ingreso', patch.tipoDeIngreso);
    addNumber('Descuentos', patch.descuentos);
    addNumber('Recargo_old', patch.recargoOld);
    addNumber('Intereses', patch.intereses);
    addVarchar('Num_tramite', patch.numTramite);
    addVarchar('Cod_Adoquinado', patch.codAdoquinado);
    addInt('Cuota_Del', patch.cuotaDel);
    addVarchar('nombre', patch.nombre);
    addNumber('Recargo_REG', patch.recargoReg);
    addInt('Notificacion', patch.notificacion);
    addInt('Citacion', patch.citacion);
    addVarchar('Comentario1', patch.comentario1);
    addVarchar('Recaudador', patch.recaudador);
    addDateTime('fechaEmision', patch.fechaEmision);
    addVarchar('ClaveCatastralAux', patch.claveCatastralAux);
    addVarchar('direccionAux', patch.direccionAux);
    addVarchar('Comentario2', patch.comentario2);
    addInt('IndicadorReconexion', patch.indicadorReconexion);
    addInt('IdObraPredio', patch.idObraPredio);
    addVarchar('FormaDePago', patch.formaDePago);
    addNumber('IVA', patch.iva);
    addVarchar('FechaPagoAux', patch.fechaPagoAux);
    addInt('EstadoImpresion', patch.estadoImpresion);
    addDateTime('FechaImpresion', patch.fechaImpresion);
    addInt('NumeroImpresion', patch.numeroImpresion);
    addInt('SecuenciaAcometida', patch.secuenciaAcometida);
    addNumber('ValorTerceros', patch.valorTerceros);
    addInt('TipoCliente', patch.tipoCliente);
    addVarchar('NumeroFacturaSerie', patch.numeroFacturaSerie);
    addVarchar('NumeroSerie', patch.numeroSerie);
    addVarchar('NumeroFactura', patch.numeroFactura);
    addVarchar('Autorizacion', patch.autorizacion);
    addVarchar('generadoXML', patch.generadoXml);
    addNumber('condonacion', patch.condonacion);
    addNumber('interes_mejoras', patch.interesMejoras);
    addNumber('interes_mejoras_nc', patch.interesMejorasNc);
    addNumber('multas_mejoras', patch.multasMejoras);
    addNumber('multas_mejoras_act', patch.multasMejorasAct);
    addVarchar('numeroxml', patch.numeroXml);
    addVarchar('condonado', patch.condonado);
    addDateTime('fecha_factura', patch.fechaFactura);
    addDateTime('fecha_factura_multas', patch.fechaFacturaMultas);
    addVarchar('convenio', patch.convenio);
    addDateTime('fecha_compensacion', patch.fechaCompensacion);
    addVarchar('cod_ingreso_mejoras', patch.codIngresoMejoras);
    addNumber('multa_reconexcion', patch.multaReconexcion);
    addNumber('tasa_basura', patch.tasaBasura);
    addNumber('tasa_basura_anterior', patch.tasaBasuraAnterior);
    addNumber('descuento_tb', patch.descuentoTb);
    addVarchar(
      'usuario_ultima_actualizacion_tasa',
      patch.usuarioUltimaActualizacionTasa,
    );
    addNumber('tasa_basura_anterior_oficial', patch.tasaBasuraAnteriorOficial);
    addNumber('saldo_favor_cliente_oficial', patch.saldoFavorClienteOficial);
    addNumber('saldo_favor_empresa', patch.saldoFavorEmpresa);
    addNumber('tasaB_marzo', patch.tasaBMarzo);
    addNumber('tasa_basura_despues_convenio', patch.tasaBasuraDespuesConvenio);

    return /*sql*/ `
      UPDATE dbo.Datos_ingreso
      SET ${assignments.join(', ')}
      WHERE Cod_Ingreso = ${SqlLiteralHelper.toInt(codIngreso)};
    `;
  }

  public static buildDeleteQuery(codIngreso: number): string {
    return /*sql*/ `
      DELETE FROM dbo.Datos_ingreso
      WHERE Cod_Ingreso = ${SqlLiteralHelper.toInt(codIngreso)};
    `;
  }
}
