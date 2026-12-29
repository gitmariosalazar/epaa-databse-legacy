import { Injectable, Logger } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../shared/connections/database/abstract/abstract.database';
import {
  LegacyCitizen,
  LegacyCitizenProps,
  UpdateLegacyCitizenPatch,
} from '../../domain/entities/legacy-citizen.entity';
import {
  LegacyConnection,
  LegacyConnectionProps,
  UpdateLegacyConnectionPatch,
} from '../../domain/entities/legacy-connection.entity';
import {
  LegacyIncomeData,
  LegacyIncomeDataProps,
  UpdateLegacyIncomeDataPatch,
} from '../../domain/entities/legacy-income-data.entity';

interface InformationSchemaColumnRow {
  readonly COLUMN_NAME?: string;
  readonly DATA_TYPE?: string;
  readonly CHARACTER_MAXIMUM_LENGTH?: number | string | null;
}

interface ColumnSchemaMeta {
  readonly columnName: string;
  readonly dataType: string;
  readonly maxLength: number | null;
}

const CITIZEN_PROP_TO_COLUMN: Readonly<
  Record<keyof LegacyCitizenProps, string>
> = {
  cedula: 'CED_IDENT_CIUDADANO',
  apellidos: 'APELLIDOS_CIUDADANO',
  nombres: 'NOMBRES_CIUDADANO',
  canton: 'CANTON',
  ciudadDomicilio: 'CIUDAD_DOM_CIUDADANO',
  direccionDomicilio: 'DIRECCION_DOM_CIUDADANO',
  telefono: 'TELEFONO_CIUDADANO',
  celular: 'Celular',
  email: 'EMAIL_CIUDADANO',
  fechaNacimiento: 'FECHA_NAC_CIUDADANO',
  estadoCivil: 'ESTADO_CIVIL_CIUDADANO',
  pais: 'PAIS',
  vecino: 'VECINO_CIUDADANO',
  borrarTipoIdentificacion: 'Borrar_TipoIdentificacion',
  borrarUsuario: 'Borrar_Usuario',
  bloqueado: 'Bloqueado',
  sexo: 'Sexo',
  conyuge: 'Conyuge',
  fallecido: 'Fallecido',
  numeroCargasFamiliares: 'NumeroCargasFamiliares',
  profesion: 'Profesion',
  celular2: 'Celular2',
  tipoIdentificacion: 'tipo_identificacion',
};

const CONNECTION_PROP_TO_COLUMN: Readonly<
  Record<keyof LegacyConnectionProps, string>
> = {
  cedulaCiudadano: 'CedulaCiudadano',
  sector: 'Sector',
  cuenta: 'Cuenta',
  numeroDeMedidor: 'NumeroDeMedidor',
  direccion: 'Direccion',
  tarifa: 'Tarifa',
  comentario: 'Comentario',
  secuencia: 'Secuencia',
  numeroDeContrato: 'NumeroDeContrato',
  alcantarillado: 'Alcantarillado',
  estado: 'Estado',
  codCatastralPredio: 'COD_CATASTRAL_PREDIO',
  terceraEdad: 'TerceraEdad',
  fechaCreacion: 'Fecha_Creacion',
  cedulaArrendatario: 'CedulaArrendatario',
  codBarras: 'CodBarras',
  latitud: 'Latitud',
  longitud: 'Longitud',
  numPersonas: 'NumPersonas',
  zona: 'Zona',
  usuarioCreacion: 'UsuarioCreacion',
  discapacidad: 'Discapacidad',
  estado2: 'estado2',
  comentario3: 'comentario3',
  fallecido: 'fallecido',
  fechaFallecido: 'fecha_fallecido',
  porcTerceraEdad: 'porc_tercera_edad',
  porcDiscapacidad: 'porc_discapacidad',
  tipoIdentificacion: 'tipo_identificacion',
  observacionOficina: 'observacion_oficina',
  celular: 'celular',
  operadora: 'operadora',
  detalleAcometida: 'detalle_acometida',
  claveCatastral: 'clave_catastral',
  usuarioActualizacion: 'usuario_actualizacion',
  codigoPredioActual: 'codigo_predio_actual',
};

const INCOME_DATA_PROP_TO_COLUMN: Readonly<
  Record<keyof LegacyIncomeDataProps, string>
> = {
  codIngreso: 'Cod_Ingreso',
  codClienteIngreso: 'CodCliente_Ingreso',
  codTituloDatos: 'Cod_Titulo_Datos',
  numeroTitulo: 'NumeroTitulo',
  valorTitulo: 'Valor_Titulo',
  fechaIngreso: 'Fecha_Ingreso',
  fechaVencimiento: 'Fecha_Vencimiento',
  fechaVencInteres: 'Fecha_Venc_Interes',
  fechaPago: 'Fecha_Pago',
  nombreEsp: 'Nombre_Esp',
  comentario: 'Comentario',
  direccion: 'Direccion',
  userIngreso: 'User_Ingreso',
  userCobro: 'User_Cobro',
  claveCatastral: 'ClaveCatastral',
  avaluoComercial: 'Avaluo_Comercial',
  avaluoCatastral: 'Avaluo_Catastral',
  baseImponible: 'Base_Imponible',
  estadoIngreso: 'Estado_Ingreso',
  tipoDeIngreso: 'Tipo_De_Ingreso',
  descuentos: 'Descuentos',
  recargoOld: 'Recargo_old',
  intereses: 'Intereses',
  numTramite: 'Num_tramite',
  codAdoquinado: 'Cod_Adoquinado',
  cuotaDel: 'Cuota_Del',
  nombre: 'nombre',
  recargoReg: 'Recargo_REG',
  notificacion: 'Notificacion',
  citacion: 'Citacion',
  comentario1: 'Comentario1',
  recaudador: 'Recaudador',
  fechaEmision: 'fechaEmision',
  claveCatastralAux: 'ClaveCatastralAux',
  direccionAux: 'direccionAux',
  comentario2: 'Comentario2',
  indicadorReconexion: 'IndicadorReconexion',
  idObraPredio: 'IdObraPredio',
  formaDePago: 'FormaDePago',
  iva: 'IVA',
  fechaPagoAux: 'FechaPagoAux',
  estadoImpresion: 'EstadoImpresion',
  fechaImpresion: 'FechaImpresion',
  numeroImpresion: 'NumeroImpresion',
  secuenciaAcometida: 'SecuenciaAcometida',
  valorTerceros: 'ValorTerceros',
  tipoCliente: 'TipoCliente',
  numeroFacturaSerie: 'NumeroFacturaSerie',
  numeroSerie: 'NumeroSerie',
  numeroFactura: 'NumeroFactura',
  autorizacion: 'Autorizacion',
  generadoXml: 'generadoXML',
  condonacion: 'condonacion',
  interesMejoras: 'interes_mejoras',
  interesMejorasNc: 'interes_mejoras_nc',
  multasMejoras: 'multas_mejoras',
  multasMejorasAct: 'multas_mejoras_act',
  numeroXml: 'numeroxml',
  condonado: 'condonado',
  fechaFactura: 'fecha_factura',
  fechaFacturaMultas: 'fecha_factura_multas',
  convenio: 'convenio',
  fechaCompensacion: 'fecha_compensacion',
  codIngresoMejoras: 'cod_ingreso_mejoras',
  multaReconexcion: 'multa_reconexcion',
  recargo: 'Recargo',
  tasaBasura: 'tasa_basura',
  tasaBasuraAnterior: 'tasa_basura_anterior',
  descuentoTb: 'descuento_tb',
  usuarioUltimaActualizacionTasa: 'usuario_ultima_actualizacion_tasa',
  tasaBasuraAnteriorOficial: 'tasa_basura_anterior_oficial',
  saldoFavorClienteOficial: 'saldo_favor_cliente_oficial',
  saldoFavorEmpresa: 'saldo_favor_empresa',
  tasaBMarzo: 'tasaB_marzo',
  tasaBasuraDespuesConvenio: 'tasa_basura_despues_convenio',
};

type LegacyGuardedTable = 'CIUDADANO' | 'AP_ACOMETIDAS' | 'Datos_ingreso';

const INTEGER_TYPES = new Set(['int', 'smallint', 'tinyint', 'bigint']);
const NUMERIC_TYPES = new Set([
  'decimal',
  'numeric',
  'float',
  'real',
  'money',
  'smallmoney',
]);
const STRING_TYPES = new Set([
  'varchar',
  'nvarchar',
  'char',
  'nchar',
  'text',
  'ntext',
]);

type CoerceResult =
  | { readonly action: 'keep'; readonly value: unknown }
  | { readonly action: 'skip' };

/**
 * LegacyTableSchemaGuard — Infrastructure Schema Introspection & Coercion Guard (SRP)
 *
 * Lee y cachea `INFORMATION_SCHEMA.COLUMNS` de `dbo.CIUDADANO` y `dbo.AP_ACOMETIDAS`
 * en el motor activo (SQL Server 2000 o SQL Server 2022) para:
 *  1. Truncar valores string a `CHARACTER_MAXIMUM_LENGTH` exacto (evita error 8152).
 *  2. Coercionar o descartar valores incompatibles con columnas numéricas como
 *     `dbo.CIUDADANO.tipo_identificacion` (INT en SQL Server 2000; evita error 245).
 */
@Injectable()
export class LegacyTableSchemaGuard {
  private readonly logger = new Logger(LegacyTableSchemaGuard.name);
  private readonly schemaCache = new Map<
    string,
    ReadonlyMap<string, ColumnSchemaMeta>
  >();

  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async sanitizeCitizenForInsert(
    citizen: LegacyCitizen,
  ): Promise<LegacyCitizen> {
    const schema = await this.getTableSchema('CIUDADANO');
    const rawProps: Record<string, unknown> = {
      cedula: citizen.cedula,
      apellidos: citizen.apellidos,
      nombres: citizen.nombres,
      canton: citizen.canton,
      ciudadDomicilio: citizen.ciudadDomicilio,
      direccionDomicilio: citizen.direccionDomicilio,
      telefono: citizen.telefono,
      celular: citizen.celular,
      email: citizen.email,
      fechaNacimiento: citizen.fechaNacimiento,
      estadoCivil: citizen.estadoCivil,
      pais: citizen.pais,
      vecino: citizen.vecino,
      borrarTipoIdentificacion: citizen.borrarTipoIdentificacion,
      borrarUsuario: citizen.borrarUsuario,
      bloqueado: citizen.bloqueado,
      sexo: citizen.sexo,
      conyuge: citizen.conyuge,
      fallecido: citizen.fallecido,
      numeroCargasFamiliares: citizen.numeroCargasFamiliares,
      profesion: citizen.profesion,
      celular2: citizen.celular2,
      tipoIdentificacion: citizen.tipoIdentificacion,
    };

    for (const [propKey, columnName] of Object.entries(
      CITIZEN_PROP_TO_COLUMN,
    )) {
      const coerced = this.coerceValue(
        'CIUDADANO',
        columnName,
        rawProps[propKey],
        schema,
        'INSERT',
      );
      rawProps[propKey] = coerced.action === 'keep' ? coerced.value : null;
    }

    return LegacyCitizen.reconstitute(
      rawProps as unknown as LegacyCitizenProps,
    );
  }

  public async sanitizeCitizenPatchForUpdate(
    patch: UpdateLegacyCitizenPatch,
  ): Promise<UpdateLegacyCitizenPatch> {
    const schema = await this.getTableSchema('CIUDADANO');
    const sanitized: Record<string, unknown> = {};

    for (const [propKey, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      const columnName =
        CITIZEN_PROP_TO_COLUMN[propKey as keyof LegacyCitizenProps];
      if (!columnName) continue;

      const coerced = this.coerceValue(
        'CIUDADANO',
        columnName,
        value,
        schema,
        'UPDATE',
      );
      if (coerced.action === 'keep') {
        sanitized[propKey] = coerced.value;
      }
    }

    return sanitized as UpdateLegacyCitizenPatch;
  }

  public async sanitizeConnectionForInsert(
    connection: LegacyConnection,
  ): Promise<LegacyConnection> {
    const schema = await this.getTableSchema('AP_ACOMETIDAS');
    const rawProps: Record<string, unknown> = {
      cedulaCiudadano: connection.cedulaCiudadano,
      sector: connection.sector,
      cuenta: connection.cuenta,
      numeroDeMedidor: connection.numeroDeMedidor,
      direccion: connection.direccion,
      tarifa: connection.tarifa,
      comentario: connection.comentario,
      secuencia: connection.secuencia,
      numeroDeContrato: connection.numeroDeContrato,
      alcantarillado: connection.alcantarillado,
      estado: connection.estado,
      codCatastralPredio: connection.codCatastralPredio,
      terceraEdad: connection.terceraEdad,
      fechaCreacion: connection.fechaCreacion,
      cedulaArrendatario: connection.cedulaArrendatario,
      codBarras: connection.codBarras,
      latitud: connection.latitud,
      longitud: connection.longitud,
      numPersonas: connection.numPersonas,
      zona: connection.zona,
      usuarioCreacion: connection.usuarioCreacion,
      discapacidad: connection.discapacidad,
      estado2: connection.estado2,
      comentario3: connection.comentario3,
      fallecido: connection.fallecido,
      fechaFallecido: connection.fechaFallecido,
      porcTerceraEdad: connection.porcTerceraEdad,
      porcDiscapacidad: connection.porcDiscapacidad,
      tipoIdentificacion: connection.tipoIdentificacion,
      observacionOficina: connection.observacionOficina,
      celular: connection.celular,
      operadora: connection.operadora,
      detalleAcometida: connection.detalleAcometida,
      claveCatastral: connection.claveCatastral,
      usuarioActualizacion: connection.usuarioActualizacion,
      codigoPredioActual: connection.codigoPredioActual,
    };

    for (const [propKey, columnName] of Object.entries(
      CONNECTION_PROP_TO_COLUMN,
    )) {
      const coerced = this.coerceValue(
        'AP_ACOMETIDAS',
        columnName,
        rawProps[propKey],
        schema,
        'INSERT',
      );
      rawProps[propKey] = coerced.action === 'keep' ? coerced.value : null;
    }

    return LegacyConnection.reconstitute(
      rawProps as unknown as LegacyConnectionProps,
    );
  }

  public async sanitizeConnectionPatchForUpdate(
    patch: UpdateLegacyConnectionPatch,
  ): Promise<UpdateLegacyConnectionPatch> {
    const schema = await this.getTableSchema('AP_ACOMETIDAS');
    const sanitized: Record<string, unknown> = {};

    for (const [propKey, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      const columnName =
        CONNECTION_PROP_TO_COLUMN[propKey as keyof LegacyConnectionProps];
      if (!columnName) continue;

      const coerced = this.coerceValue(
        'AP_ACOMETIDAS',
        columnName,
        value,
        schema,
        'UPDATE',
      );
      if (coerced.action === 'keep') {
        sanitized[propKey] = coerced.value;
      }
    }

    return sanitized as UpdateLegacyConnectionPatch;
  }

  public async sanitizeIncomeDataForInsert(
    incomeData: LegacyIncomeData,
  ): Promise<LegacyIncomeData> {
    const schema = await this.getTableSchema('Datos_ingreso');
    const rawProps: Record<string, unknown> = { ...incomeData };

    for (const [propKey, columnName] of Object.entries(
      INCOME_DATA_PROP_TO_COLUMN,
    )) {
      if (propKey === 'recargo') continue;
      const coerced = this.coerceValue(
        'Datos_ingreso',
        columnName,
        rawProps[propKey],
        schema,
        'INSERT',
      );
      rawProps[propKey] = coerced.action === 'keep' ? coerced.value : null;
    }

    return LegacyIncomeData.reconstitute(
      rawProps as unknown as LegacyIncomeDataProps,
    );
  }

  public async sanitizeIncomeDataPatchForUpdate(
    patch: UpdateLegacyIncomeDataPatch,
  ): Promise<UpdateLegacyIncomeDataPatch> {
    const schema = await this.getTableSchema('Datos_ingreso');
    const sanitized: Record<string, unknown> = {};

    for (const [propKey, value] of Object.entries(patch)) {
      if (value === undefined || propKey === 'recargo') continue;
      const columnName =
        INCOME_DATA_PROP_TO_COLUMN[propKey as keyof LegacyIncomeDataProps];
      if (!columnName) continue;

      const coerced = this.coerceValue(
        'Datos_ingreso',
        columnName,
        value,
        schema,
        'UPDATE',
      );
      if (coerced.action === 'keep') {
        sanitized[propKey] = coerced.value;
      }
    }

    return sanitized as UpdateLegacyIncomeDataPatch;
  }

  private coerceValue(
    tableName: LegacyGuardedTable,
    columnName: string,
    value: unknown,
    schema: ReadonlyMap<string, ColumnSchemaMeta>,
    operation: 'INSERT' | 'UPDATE',
  ): CoerceResult {
    if (value === null || value === undefined) {
      return { action: 'keep', value: null };
    }

    const meta = schema.get(columnName.toLowerCase());
    if (!meta) {
      return this.applyFallbackCoercion(
        tableName,
        columnName,
        value,
        operation,
      );
    }

    const dataType = meta.dataType.toLowerCase();

    // 1. Columnas enteras (ej. dbo.CIUDADANO.tipo_identificacion en SQL Server 2000)
    if (INTEGER_TYPES.has(dataType)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { action: 'keep', value: Math.trunc(value) };
      }
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (/^-?\d+$/.test(trimmed)) {
          return { action: 'keep', value: String(Number.parseInt(trimmed, 10)) };
        }
        this.logger.warn(
          `⚠️ [SCHEMA-GUARD] dbo.${tableName}.${meta.columnName} is ${dataType.toUpperCase()}; incompatible value "${trimmed}" -> ${operation === 'UPDATE' ? 'SKIPPED' : 'NULL'}`,
        );
        return operation === 'UPDATE'
          ? { action: 'skip' }
          : { action: 'keep', value: null };
      }
      return { action: 'keep', value };
    }

    // 2. Columnas numéricas decimales/flotantes
    if (NUMERIC_TYPES.has(dataType)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return { action: 'keep', value };
      }
      if (typeof value === 'string') {
        const parsed = Number(value.trim());
        if (Number.isFinite(parsed)) {
          return { action: 'keep', value: parsed };
        }
        this.logger.warn(
          `⚠️ [SCHEMA-GUARD] dbo.${tableName}.${meta.columnName} is ${dataType.toUpperCase()}; incompatible value "${value}" -> ${operation === 'UPDATE' ? 'SKIPPED' : 'NULL'}`,
        );
        return operation === 'UPDATE'
          ? { action: 'skip' }
          : { action: 'keep', value: null };
      }
      return { action: 'keep', value };
    }

    // 3. Columnas de texto con longitud fija/máxima (evita SQL Server error 8152)
    if (
      STRING_TYPES.has(dataType) &&
      meta.maxLength !== null &&
      meta.maxLength > 0
    ) {
      if (typeof value === 'string' && value.length > meta.maxLength) {
        const truncated = value.slice(0, meta.maxLength);
        this.logger.warn(
          `✂️ [SCHEMA-GUARD] Truncated dbo.${tableName}.${meta.columnName} (${dataType}(${meta.maxLength})) from ${value.length} to ${meta.maxLength} chars: "${value}" -> "${truncated}"`,
        );
        return { action: 'keep', value: truncated };
      }
      if (typeof value === 'number') {
        const asText = String(value);
        if (asText.length > meta.maxLength) {
          const truncatedNum = Number(asText.slice(0, meta.maxLength));
          if (Number.isFinite(truncatedNum)) {
            this.logger.warn(
              `✂️ [SCHEMA-GUARD] Truncated numeric value for dbo.${tableName}.${meta.columnName} (${dataType}(${meta.maxLength})): ${asText} -> ${truncatedNum}`,
            );
            return { action: 'keep', value: truncatedNum };
          }
        }
      }
    }

    return { action: 'keep', value };
  }

  private applyFallbackCoercion(
    tableName: LegacyGuardedTable,
    columnName: string,
    value: unknown,
    operation: 'INSERT' | 'UPDATE',
  ): CoerceResult {
    if (
      tableName === 'CIUDADANO' &&
      columnName.toLowerCase() === 'tipo_identificacion' &&
      typeof value === 'string' &&
      !/^-?\d+$/.test(value.trim())
    ) {
      this.logger.warn(
        `⚠️ [SCHEMA-GUARD:FALLBACK] Skipping non-numeric dbo.CIUDADANO.tipo_identificacion="${value}"`,
      );
      return operation === 'UPDATE'
        ? { action: 'skip' }
        : { action: 'keep', value: null };
    }

    if (
      tableName === 'AP_ACOMETIDAS' &&
      columnName.toLowerCase() === 'usuario_actualizacion' &&
      typeof value === 'string' &&
      value.length > 20
    ) {
      const truncated = value.slice(0, 20);
      this.logger.warn(
        `✂️ [SCHEMA-GUARD:FALLBACK] Truncated dbo.AP_ACOMETIDAS.usuario_actualizacion from ${value.length} to 20 chars`,
      );
      return { action: 'keep', value: truncated };
    }

    return { action: 'keep', value };
  }

  private async getTableSchema(
    tableName: LegacyGuardedTable,
  ): Promise<ReadonlyMap<string, ColumnSchemaMeta>> {
    const cached = this.schemaCache.get(tableName);
    if (cached) return cached;

    try {
      const rows = await this.databaseService.query<InformationSchemaColumnRow>(
        `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = '${tableName}';`,
      );

      const map = new Map<string, ColumnSchemaMeta>();
      for (const row of rows) {
        const columnName = String(row.COLUMN_NAME ?? '').trim();
        const dataType = String(row.DATA_TYPE ?? '').trim();
        if (!columnName || !dataType) continue;
        const rawLen = row.CHARACTER_MAXIMUM_LENGTH;
        const parsedLen =
          rawLen === null || rawLen === undefined ? null : Number(rawLen);
        map.set(columnName.toLowerCase(), {
          columnName,
          dataType,
          maxLength:
            parsedLen !== null && Number.isFinite(parsedLen) && parsedLen > 0
              ? Math.trunc(parsedLen)
              : null,
        });
      }

      if (map.size > 0) {
        this.schemaCache.set(tableName, map);
        const summary = Array.from(map.values())
          .map((col) =>
            col.maxLength
              ? `${col.columnName}:${col.dataType}(${col.maxLength})`
              : `${col.columnName}:${col.dataType}`,
          )
          .join(', ');
        this.logger.log(
          `📋 [SCHEMA-GUARD] Cached live SQL Server schema for dbo.${tableName} (${map.size} cols): ${summary}`,
        );
      }

      return map;
    } catch (error: unknown) {
      this.logger.warn(
        `⚠️ [SCHEMA-GUARD] Could not introspect INFORMATION_SCHEMA.COLUMNS for dbo.${tableName}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return new Map<string, ColumnSchemaMeta>();
    }
  }
}
