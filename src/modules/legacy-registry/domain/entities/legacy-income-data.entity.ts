import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';

export interface LegacyIncomeDataProps {
  readonly codIngreso: number;
  readonly codClienteIngreso: string;
  readonly codTituloDatos: string;
  readonly numeroTitulo: number | null;
  readonly valorTitulo: number;
  readonly fechaIngreso: string;
  readonly fechaVencimiento: string | null;
  readonly fechaVencInteres: string | null;
  readonly fechaPago: string | null;
  readonly nombreEsp: string | null;
  readonly comentario: string | null;
  readonly direccion: string | null;
  readonly userIngreso: string;
  readonly userCobro: string | null;
  readonly claveCatastral: string | null;
  readonly avaluoComercial: number | null;
  readonly avaluoCatastral: number | null;
  readonly baseImponible: number | null;
  readonly estadoIngreso: string | null;
  readonly tipoDeIngreso: string | null;
  readonly descuentos: number | null;
  readonly recargoOld: number | null;
  readonly intereses: number | null;
  readonly numTramite: string | null;
  readonly codAdoquinado: string | null;
  readonly cuotaDel: number | null;
  readonly nombre: string | null;
  readonly recargoReg: number | null;
  readonly notificacion: number | null;
  readonly citacion: number | null;
  readonly comentario1: string | null;
  readonly recaudador: string | null;
  readonly fechaEmision: string | null;
  readonly claveCatastralAux: string | null;
  readonly direccionAux: string | null;
  readonly comentario2: string | null;
  readonly indicadorReconexion: number | null;
  readonly idObraPredio: number | null;
  readonly formaDePago: string | null;
  readonly iva: number | null;
  readonly fechaPagoAux: string | null;
  readonly estadoImpresion: number | null;
  readonly fechaImpresion: string | null;
  readonly numeroImpresion: number | null;
  readonly secuenciaAcometida: number | null;
  readonly valorTerceros: number | null;
  readonly tipoCliente: number | null;
  readonly numeroFacturaSerie: string | null;
  readonly numeroSerie: string | null;
  readonly numeroFactura: string | null;
  readonly autorizacion: string | null;
  readonly generadoXml: string | null;
  readonly condonacion: number | null;
  readonly interesMejoras: number | null;
  readonly interesMejorasNc: number | null;
  readonly multasMejoras: number | null;
  readonly multasMejorasAct: number | null;
  readonly numeroXml: string | null;
  readonly condonado: string | null;
  readonly fechaFactura: string | null;
  readonly fechaFacturaMultas: string | null;
  readonly convenio: string | null;
  readonly fechaCompensacion: string | null;
  readonly codIngresoMejoras: string | null;
  readonly multaReconexcion: number | null;
  /** Columna computada en SQL Server (`Computed = yes`): solo lectura. */
  readonly recargo: number | null;
  readonly tasaBasura: number | null;
  readonly tasaBasuraAnterior: number | null;
  readonly descuentoTb: number | null;
  readonly usuarioUltimaActualizacionTasa: string | null;
  readonly tasaBasuraAnteriorOficial: number | null;
  readonly saldoFavorClienteOficial: number | null;
  readonly saldoFavorEmpresa: number | null;
  readonly tasaBMarzo: number | null;
  readonly tasaBasuraDespuesConvenio: number | null;
}

export type CreateLegacyIncomeDataProps = {
  readonly codIngreso?: number | null;
  readonly codClienteIngreso: string;
  readonly codTituloDatos: string;
  readonly numeroTitulo?: number | null;
  readonly valorTitulo: number;
  readonly fechaIngreso?: string | null;
  readonly fechaVencimiento?: string | null;
  readonly fechaVencInteres?: string | null;
  readonly fechaPago?: string | null;
  readonly nombreEsp?: string | null;
  readonly comentario?: string | null;
  readonly direccion?: string | null;
  readonly userIngreso: string;
  readonly userCobro?: string | null;
  readonly claveCatastral?: string | null;
  readonly avaluoComercial?: number | null;
  readonly avaluoCatastral?: number | null;
  readonly baseImponible?: number | null;
  readonly estadoIngreso?: string | null;
  readonly tipoDeIngreso?: string | null;
  readonly descuentos?: number | null;
  readonly recargoOld?: number | null;
  readonly intereses?: number | null;
  readonly numTramite?: string | null;
  readonly codAdoquinado?: string | null;
  readonly cuotaDel?: number | null;
  readonly nombre?: string | null;
  readonly recargoReg?: number | null;
  readonly notificacion?: number | null;
  readonly citacion?: number | null;
  readonly comentario1?: string | null;
  readonly recaudador?: string | null;
  readonly fechaEmision?: string | null;
  readonly claveCatastralAux?: string | null;
  readonly direccionAux?: string | null;
  readonly comentario2?: string | null;
  readonly indicadorReconexion?: number | null;
  readonly idObraPredio?: number | null;
  readonly formaDePago?: string | null;
  readonly iva?: number | null;
  readonly fechaPagoAux?: string | null;
  readonly estadoImpresion?: number | null;
  readonly fechaImpresion?: string | null;
  readonly numeroImpresion?: number | null;
  readonly secuenciaAcometida?: number | null;
  readonly valorTerceros?: number | null;
  readonly tipoCliente?: number | null;
  readonly numeroFacturaSerie?: string | null;
  readonly numeroSerie?: string | null;
  readonly numeroFactura?: string | null;
  readonly autorizacion?: string | null;
  readonly generadoXml?: string | null;
  readonly condonacion?: number | null;
  readonly interesMejoras?: number | null;
  readonly interesMejorasNc?: number | null;
  readonly multasMejoras?: number | null;
  readonly multasMejorasAct?: number | null;
  readonly numeroXml?: string | null;
  readonly condonado?: string | null;
  readonly fechaFactura?: string | null;
  readonly fechaFacturaMultas?: string | null;
  readonly convenio?: string | null;
  readonly fechaCompensacion?: string | null;
  readonly codIngresoMejoras?: string | null;
  readonly multaReconexcion?: number | null;
  readonly tasaBasura?: number | null;
  readonly tasaBasuraAnterior?: number | null;
  readonly descuentoTb?: number | null;
  readonly usuarioUltimaActualizacionTasa?: string | null;
  readonly tasaBasuraAnteriorOficial?: number | null;
  readonly saldoFavorClienteOficial?: number | null;
  readonly saldoFavorEmpresa?: number | null;
  readonly tasaBMarzo?: number | null;
  readonly tasaBasuraDespuesConvenio?: number | null;
};

/** Excluye PK `codIngreso` y columna computada `recargo` (`Computed = yes`). */
export type UpdateLegacyIncomeDataPatch = Partial<
  Omit<LegacyIncomeDataProps, 'codIngreso' | 'recargo'>
>;

const OPTIONAL_TEXT_FIELDS: ReadonlyArray<keyof UpdateLegacyIncomeDataPatch> = [
  'nombreEsp',
  'comentario',
  'direccion',
  'userCobro',
  'claveCatastral',
  'estadoIngreso',
  'tipoDeIngreso',
  'numTramite',
  'codAdoquinado',
  'nombre',
  'comentario1',
  'recaudador',
  'claveCatastralAux',
  'direccionAux',
  'comentario2',
  'formaDePago',
  'fechaPagoAux',
  'numeroFacturaSerie',
  'numeroSerie',
  'numeroFactura',
  'autorizacion',
  'generadoXml',
  'numeroXml',
  'condonado',
  'convenio',
  'codIngresoMejoras',
  'usuarioUltimaActualizacionTasa',
];

const OPTIONAL_INT_FIELDS: ReadonlyArray<keyof UpdateLegacyIncomeDataPatch> = [
  'numeroTitulo',
  'cuotaDel',
  'notificacion',
  'citacion',
  'indicadorReconexion',
  'idObraPredio',
  'estadoImpresion',
  'numeroImpresion',
  'secuenciaAcometida',
  'tipoCliente',
];

const OPTIONAL_FLOAT_FIELDS: ReadonlyArray<keyof UpdateLegacyIncomeDataPatch> =
  [
    'avaluoComercial',
    'avaluoCatastral',
    'baseImponible',
    'descuentos',
    'recargoOld',
    'intereses',
    'recargoReg',
    'iva',
    'valorTerceros',
    'condonacion',
    'interesMejoras',
    'interesMejorasNc',
    'multasMejoras',
    'multasMejorasAct',
    'multaReconexcion',
    'tasaBasura',
    'tasaBasuraAnterior',
    'descuentoTb',
    'tasaBasuraAnteriorOficial',
    'saldoFavorClienteOficial',
    'saldoFavorEmpresa',
    'tasaBMarzo',
    'tasaBasuraDespuesConvenio',
  ];

const OPTIONAL_DATE_FIELDS: ReadonlyArray<keyof UpdateLegacyIncomeDataPatch> = [
  'fechaVencimiento',
  'fechaVencInteres',
  'fechaPago',
  'fechaEmision',
  'fechaImpresion',
  'fechaFactura',
  'fechaFacturaMultas',
  'fechaCompensacion',
];

/**
 * LegacyIncomeData — Entidad de Dominio para `dbo.Datos_ingreso` (SQL Server 2000 & 2022)
 *
 * SRP: valida invariantes de negocio, normaliza fechas/números/textos y protege
 * la columna computada `Recargo` contra escritura accidental.
 */
export class LegacyIncomeData {
  public readonly codIngreso: number;
  public readonly codClienteIngreso: string;
  public readonly codTituloDatos: string;
  public readonly numeroTitulo: number | null;
  public readonly valorTitulo: number;
  public readonly fechaIngreso: string;
  public readonly fechaVencimiento: string | null;
  public readonly fechaVencInteres: string | null;
  public readonly fechaPago: string | null;
  public readonly nombreEsp: string | null;
  public readonly comentario: string | null;
  public readonly direccion: string | null;
  public readonly userIngreso: string;
  public readonly userCobro: string | null;
  public readonly claveCatastral: string | null;
  public readonly avaluoComercial: number | null;
  public readonly avaluoCatastral: number | null;
  public readonly baseImponible: number | null;
  public readonly estadoIngreso: string | null;
  public readonly tipoDeIngreso: string | null;
  public readonly descuentos: number | null;
  public readonly recargoOld: number | null;
  public readonly intereses: number | null;
  public readonly numTramite: string | null;
  public readonly codAdoquinado: string | null;
  public readonly cuotaDel: number | null;
  public readonly nombre: string | null;
  public readonly recargoReg: number | null;
  public readonly notificacion: number | null;
  public readonly citacion: number | null;
  public readonly comentario1: string | null;
  public readonly recaudador: string | null;
  public readonly fechaEmision: string | null;
  public readonly claveCatastralAux: string | null;
  public readonly direccionAux: string | null;
  public readonly comentario2: string | null;
  public readonly indicadorReconexion: number | null;
  public readonly idObraPredio: number | null;
  public readonly formaDePago: string | null;
  public readonly iva: number | null;
  public readonly fechaPagoAux: string | null;
  public readonly estadoImpresion: number | null;
  public readonly fechaImpresion: string | null;
  public readonly numeroImpresion: number | null;
  public readonly secuenciaAcometida: number | null;
  public readonly valorTerceros: number | null;
  public readonly tipoCliente: number | null;
  public readonly numeroFacturaSerie: string | null;
  public readonly numeroSerie: string | null;
  public readonly numeroFactura: string | null;
  public readonly autorizacion: string | null;
  public readonly generadoXml: string | null;
  public readonly condonacion: number | null;
  public readonly interesMejoras: number | null;
  public readonly interesMejorasNc: number | null;
  public readonly multasMejoras: number | null;
  public readonly multasMejorasAct: number | null;
  public readonly numeroXml: string | null;
  public readonly condonado: string | null;
  public readonly fechaFactura: string | null;
  public readonly fechaFacturaMultas: string | null;
  public readonly convenio: string | null;
  public readonly fechaCompensacion: string | null;
  public readonly codIngresoMejoras: string | null;
  public readonly multaReconexcion: number | null;
  public readonly recargo: number | null;
  public readonly tasaBasura: number | null;
  public readonly tasaBasuraAnterior: number | null;
  public readonly descuentoTb: number | null;
  public readonly usuarioUltimaActualizacionTasa: string | null;
  public readonly tasaBasuraAnteriorOficial: number | null;
  public readonly saldoFavorClienteOficial: number | null;
  public readonly saldoFavorEmpresa: number | null;
  public readonly tasaBMarzo: number | null;
  public readonly tasaBasuraDespuesConvenio: number | null;

  private constructor(props: LegacyIncomeDataProps) {
    this.codIngreso = props.codIngreso;
    this.codClienteIngreso = props.codClienteIngreso;
    this.codTituloDatos = props.codTituloDatos;
    this.numeroTitulo = props.numeroTitulo;
    this.valorTitulo = props.valorTitulo;
    this.fechaIngreso = props.fechaIngreso;
    this.fechaVencimiento = props.fechaVencimiento;
    this.fechaVencInteres = props.fechaVencInteres;
    this.fechaPago = props.fechaPago;
    this.nombreEsp = props.nombreEsp;
    this.comentario = props.comentario;
    this.direccion = props.direccion;
    this.userIngreso = props.userIngreso;
    this.userCobro = props.userCobro;
    this.claveCatastral = props.claveCatastral;
    this.avaluoComercial = props.avaluoComercial;
    this.avaluoCatastral = props.avaluoCatastral;
    this.baseImponible = props.baseImponible;
    this.estadoIngreso = props.estadoIngreso;
    this.tipoDeIngreso = props.tipoDeIngreso;
    this.descuentos = props.descuentos;
    this.recargoOld = props.recargoOld;
    this.intereses = props.intereses;
    this.numTramite = props.numTramite;
    this.codAdoquinado = props.codAdoquinado;
    this.cuotaDel = props.cuotaDel;
    this.nombre = props.nombre;
    this.recargoReg = props.recargoReg;
    this.notificacion = props.notificacion;
    this.citacion = props.citacion;
    this.comentario1 = props.comentario1;
    this.recaudador = props.recaudador;
    this.fechaEmision = props.fechaEmision;
    this.claveCatastralAux = props.claveCatastralAux;
    this.direccionAux = props.direccionAux;
    this.comentario2 = props.comentario2;
    this.indicadorReconexion = props.indicadorReconexion;
    this.idObraPredio = props.idObraPredio;
    this.formaDePago = props.formaDePago;
    this.iva = props.iva;
    this.fechaPagoAux = props.fechaPagoAux;
    this.estadoImpresion = props.estadoImpresion;
    this.fechaImpresion = props.fechaImpresion;
    this.numeroImpresion = props.numeroImpresion;
    this.secuenciaAcometida = props.secuenciaAcometida;
    this.valorTerceros = props.valorTerceros;
    this.tipoCliente = props.tipoCliente;
    this.numeroFacturaSerie = props.numeroFacturaSerie;
    this.numeroSerie = props.numeroSerie;
    this.numeroFactura = props.numeroFactura;
    this.autorizacion = props.autorizacion;
    this.generadoXml = props.generadoXml;
    this.condonacion = props.condonacion;
    this.interesMejoras = props.interesMejoras;
    this.interesMejorasNc = props.interesMejorasNc;
    this.multasMejoras = props.multasMejoras;
    this.multasMejorasAct = props.multasMejorasAct;
    this.numeroXml = props.numeroXml;
    this.condonado = props.condonado;
    this.fechaFactura = props.fechaFactura;
    this.fechaFacturaMultas = props.fechaFacturaMultas;
    this.convenio = props.convenio;
    this.fechaCompensacion = props.fechaCompensacion;
    this.codIngresoMejoras = props.codIngresoMejoras;
    this.multaReconexcion = props.multaReconexcion;
    this.recargo = props.recargo;
    this.tasaBasura = props.tasaBasura;
    this.tasaBasuraAnterior = props.tasaBasuraAnterior;
    this.descuentoTb = props.descuentoTb;
    this.usuarioUltimaActualizacionTasa = props.usuarioUltimaActualizacionTasa;
    this.tasaBasuraAnteriorOficial = props.tasaBasuraAnteriorOficial;
    this.saldoFavorClienteOficial = props.saldoFavorClienteOficial;
    this.saldoFavorEmpresa = props.saldoFavorEmpresa;
    this.tasaBMarzo = props.tasaBMarzo;
    this.tasaBasuraDespuesConvenio = props.tasaBasuraDespuesConvenio;
  }

  public static normalizeCodIngreso(raw: number | string): number {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      throw new ValidationDomainException(
        'Cod_Ingreso (codIngreso) must be a positive integer.',
      );
    }
    return parsed;
  }

  public static normalizeCodCliente(raw: string): string {
    const value = String(raw ?? '').trim();
    if (!value) {
      throw new ValidationDomainException(
        'CodCliente_Ingreso (codClienteIngreso) is required.',
      );
    }
    if (value.length > 13) {
      throw new ValidationDomainException(
        'CodCliente_Ingreso (codClienteIngreso) must not exceed 13 characters.',
      );
    }
    return value;
  }

  public static normalizeCodTitulo(raw: string): string {
    const value = String(raw ?? '').trim();
    if (!value) {
      throw new ValidationDomainException(
        'Cod_Titulo_Datos (codTituloDatos) is required.',
      );
    }
    if (value.length > 3) {
      throw new ValidationDomainException(
        'Cod_Titulo_Datos (codTituloDatos) must not exceed 3 characters.',
      );
    }
    return value;
  }

  public static createNew(input: CreateLegacyIncomeDataProps): LegacyIncomeData {
    const codIngreso =
      input.codIngreso !== undefined && input.codIngreso !== null
        ? LegacyIncomeData.normalizeCodIngreso(input.codIngreso)
        : 0;
    const codClienteIngreso = LegacyIncomeData.normalizeCodCliente(
      input.codClienteIngreso,
    );
    const codTituloDatos = LegacyIncomeData.normalizeCodTitulo(
      input.codTituloDatos,
    );
    const valorTitulo = LegacyIncomeData.requireNumber(
      input.valorTitulo,
      'valorTitulo',
    );
    const userIngreso = LegacyIncomeData.requireText(
      input.userIngreso,
      'userIngreso',
      25,
    );
    const fechaIngreso =
      LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaIngreso,
        'fechaIngreso',
      ) ?? new Date().toISOString();

    return new LegacyIncomeData({
      codIngreso,
      codClienteIngreso,
      codTituloDatos,
      numeroTitulo: LegacyIncomeData.normalizeOptionalInt(
        input.numeroTitulo,
        'numeroTitulo',
      ),
      valorTitulo,
      fechaIngreso,
      fechaVencimiento: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaVencimiento,
        'fechaVencimiento',
      ),
      fechaVencInteres: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaVencInteres,
        'fechaVencInteres',
      ),
      fechaPago: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaPago,
        'fechaPago',
      ),
      nombreEsp: LegacyIncomeData.normalizeOptionalText(input.nombreEsp),
      comentario: LegacyIncomeData.normalizeOptionalText(input.comentario),
      direccion: LegacyIncomeData.normalizeOptionalText(input.direccion),
      userIngreso,
      userCobro: LegacyIncomeData.normalizeOptionalText(input.userCobro),
      claveCatastral: LegacyIncomeData.normalizeOptionalText(
        input.claveCatastral,
      ),
      avaluoComercial: LegacyIncomeData.normalizeOptionalFloat(
        input.avaluoComercial,
        'avaluoComercial',
      ),
      avaluoCatastral: LegacyIncomeData.normalizeOptionalFloat(
        input.avaluoCatastral,
        'avaluoCatastral',
      ),
      baseImponible: LegacyIncomeData.normalizeOptionalFloat(
        input.baseImponible,
        'baseImponible',
      ),
      estadoIngreso: LegacyIncomeData.normalizeOptionalText(
        input.estadoIngreso,
      ),
      tipoDeIngreso: LegacyIncomeData.normalizeOptionalText(
        input.tipoDeIngreso,
      ),
      descuentos: LegacyIncomeData.normalizeOptionalFloat(
        input.descuentos,
        'descuentos',
      ),
      recargoOld: LegacyIncomeData.normalizeOptionalFloat(
        input.recargoOld,
        'recargoOld',
      ),
      intereses: LegacyIncomeData.normalizeOptionalFloat(
        input.intereses,
        'intereses',
      ),
      numTramite: LegacyIncomeData.normalizeOptionalText(input.numTramite),
      codAdoquinado: LegacyIncomeData.normalizeOptionalText(
        input.codAdoquinado,
      ),
      cuotaDel: LegacyIncomeData.normalizeOptionalInt(
        input.cuotaDel,
        'cuotaDel',
      ),
      nombre: LegacyIncomeData.normalizeOptionalText(input.nombre),
      recargoReg: LegacyIncomeData.normalizeOptionalFloat(
        input.recargoReg,
        'recargoReg',
      ),
      notificacion: LegacyIncomeData.normalizeOptionalInt(
        input.notificacion,
        'notificacion',
      ),
      citacion: LegacyIncomeData.normalizeOptionalInt(
        input.citacion,
        'citacion',
      ),
      comentario1: LegacyIncomeData.normalizeOptionalText(input.comentario1),
      recaudador: LegacyIncomeData.normalizeOptionalText(input.recaudador),
      fechaEmision: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaEmision,
        'fechaEmision',
      ),
      claveCatastralAux: LegacyIncomeData.normalizeOptionalText(
        input.claveCatastralAux,
      ),
      direccionAux: LegacyIncomeData.normalizeOptionalText(input.direccionAux),
      comentario2: LegacyIncomeData.normalizeOptionalText(input.comentario2),
      indicadorReconexion: LegacyIncomeData.normalizeOptionalInt(
        input.indicadorReconexion,
        'indicadorReconexion',
      ),
      idObraPredio: LegacyIncomeData.normalizeOptionalInt(
        input.idObraPredio,
        'idObraPredio',
      ),
      formaDePago: LegacyIncomeData.normalizeOptionalText(input.formaDePago),
      iva: LegacyIncomeData.normalizeOptionalFloat(input.iva, 'iva'),
      fechaPagoAux: LegacyIncomeData.normalizeOptionalText(input.fechaPagoAux),
      estadoImpresion: LegacyIncomeData.normalizeOptionalInt(
        input.estadoImpresion,
        'estadoImpresion',
      ),
      fechaImpresion: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaImpresion,
        'fechaImpresion',
      ),
      numeroImpresion: LegacyIncomeData.normalizeOptionalInt(
        input.numeroImpresion,
        'numeroImpresion',
      ),
      secuenciaAcometida: LegacyIncomeData.normalizeOptionalInt(
        input.secuenciaAcometida,
        'secuenciaAcometida',
      ),
      valorTerceros: LegacyIncomeData.normalizeOptionalFloat(
        input.valorTerceros,
        'valorTerceros',
      ),
      tipoCliente: LegacyIncomeData.normalizeOptionalInt(
        input.tipoCliente,
        'tipoCliente',
      ),
      numeroFacturaSerie: LegacyIncomeData.normalizeOptionalText(
        input.numeroFacturaSerie,
      ),
      numeroSerie: LegacyIncomeData.normalizeOptionalText(input.numeroSerie),
      numeroFactura: LegacyIncomeData.normalizeOptionalText(
        input.numeroFactura,
      ),
      autorizacion: LegacyIncomeData.normalizeOptionalText(input.autorizacion),
      generadoXml: LegacyIncomeData.normalizeOptionalText(input.generadoXml),
      condonacion: LegacyIncomeData.normalizeOptionalFloat(
        input.condonacion,
        'condonacion',
      ),
      interesMejoras: LegacyIncomeData.normalizeOptionalFloat(
        input.interesMejoras,
        'interesMejoras',
      ),
      interesMejorasNc: LegacyIncomeData.normalizeOptionalFloat(
        input.interesMejorasNc,
        'interesMejorasNc',
      ),
      multasMejoras: LegacyIncomeData.normalizeOptionalFloat(
        input.multasMejoras,
        'multasMejoras',
      ),
      multasMejorasAct: LegacyIncomeData.normalizeOptionalFloat(
        input.multasMejorasAct,
        'multasMejorasAct',
      ),
      numeroXml: LegacyIncomeData.normalizeOptionalText(input.numeroXml),
      condonado: LegacyIncomeData.normalizeOptionalText(input.condonado),
      fechaFactura: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaFactura,
        'fechaFactura',
      ),
      fechaFacturaMultas: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaFacturaMultas,
        'fechaFacturaMultas',
      ),
      convenio: LegacyIncomeData.normalizeOptionalText(input.convenio),
      fechaCompensacion: LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaCompensacion,
        'fechaCompensacion',
      ),
      codIngresoMejoras: LegacyIncomeData.normalizeOptionalText(
        input.codIngresoMejoras,
      ),
      multaReconexcion: LegacyIncomeData.normalizeOptionalFloat(
        input.multaReconexcion,
        'multaReconexcion',
      ),
      recargo: null,
      tasaBasura: LegacyIncomeData.normalizeOptionalFloat(
        input.tasaBasura,
        'tasaBasura',
      ),
      tasaBasuraAnterior: LegacyIncomeData.normalizeOptionalFloat(
        input.tasaBasuraAnterior,
        'tasaBasuraAnterior',
      ),
      descuentoTb: LegacyIncomeData.normalizeOptionalFloat(
        input.descuentoTb,
        'descuentoTb',
      ),
      usuarioUltimaActualizacionTasa: LegacyIncomeData.normalizeOptionalText(
        input.usuarioUltimaActualizacionTasa,
      ),
      tasaBasuraAnteriorOficial: LegacyIncomeData.normalizeOptionalFloat(
        input.tasaBasuraAnteriorOficial,
        'tasaBasuraAnteriorOficial',
      ),
      saldoFavorClienteOficial: LegacyIncomeData.normalizeOptionalFloat(
        input.saldoFavorClienteOficial,
        'saldoFavorClienteOficial',
      ),
      saldoFavorEmpresa: LegacyIncomeData.normalizeOptionalFloat(
        input.saldoFavorEmpresa,
        'saldoFavorEmpresa',
      ),
      tasaBMarzo: LegacyIncomeData.normalizeOptionalFloat(
        input.tasaBMarzo,
        'tasaBMarzo',
      ),
      tasaBasuraDespuesConvenio: LegacyIncomeData.normalizeOptionalFloat(
        input.tasaBasuraDespuesConvenio,
        'tasaBasuraDespuesConvenio',
      ),
    });
  }

  public static reconstitute(props: LegacyIncomeDataProps): LegacyIncomeData {
    return new LegacyIncomeData(props);
  }

  public static validateUpdatePatch(
    input: UpdateLegacyIncomeDataPatch,
  ): UpdateLegacyIncomeDataPatch {
    if (!input || typeof input !== 'object') {
      throw new ValidationDomainException(
        'At least one field must be provided to update Datos_ingreso.',
      );
    }

    const patch: Record<string, unknown> = {};

    if (input.codClienteIngreso !== undefined) {
      patch.codClienteIngreso = LegacyIncomeData.normalizeCodCliente(
        input.codClienteIngreso,
      );
    }
    if (input.codTituloDatos !== undefined) {
      patch.codTituloDatos = LegacyIncomeData.normalizeCodTitulo(
        input.codTituloDatos,
      );
    }
    if (input.valorTitulo !== undefined) {
      patch.valorTitulo = LegacyIncomeData.requireNumber(
        input.valorTitulo,
        'valorTitulo',
      );
    }
    if (input.fechaIngreso !== undefined) {
      const parsedDate = LegacyIncomeData.normalizeOptionalIsoDate(
        input.fechaIngreso,
        'fechaIngreso',
      );
      if (!parsedDate) {
        throw new ValidationDomainException('fechaIngreso cannot be empty.');
      }
      patch.fechaIngreso = parsedDate;
    }
    if (input.userIngreso !== undefined) {
      patch.userIngreso = LegacyIncomeData.requireText(
        input.userIngreso,
        'userIngreso',
        25,
      );
    }

    for (const key of OPTIONAL_TEXT_FIELDS) {
      if (input[key] !== undefined) {
        patch[key] = LegacyIncomeData.normalizeOptionalText(
          input[key] as string | null,
        );
      }
    }

    for (const key of OPTIONAL_INT_FIELDS) {
      if (input[key] !== undefined) {
        patch[key] = LegacyIncomeData.normalizeOptionalInt(
          input[key] as number | null,
          String(key),
        );
      }
    }

    for (const key of OPTIONAL_FLOAT_FIELDS) {
      if (input[key] !== undefined) {
        patch[key] = LegacyIncomeData.normalizeOptionalFloat(
          input[key] as number | null,
          String(key),
        );
      }
    }

    for (const key of OPTIONAL_DATE_FIELDS) {
      if (input[key] !== undefined) {
        patch[key] = LegacyIncomeData.normalizeOptionalIsoDate(
          input[key] as string | null,
          String(key),
        );
      }
    }

    if (Object.keys(patch).length === 0) {
      throw new ValidationDomainException(
        'At least one valid field must be provided to update Datos_ingreso.',
      );
    }

    return patch as UpdateLegacyIncomeDataPatch;
  }

  private static requireText(
    value: string | null | undefined,
    fieldName: string,
    maxLength: number,
  ): string {
    const trimmed = String(value ?? '').trim();
    if (!trimmed) {
      throw new ValidationDomainException(`${fieldName} is required.`);
    }
    if (trimmed.length > maxLength) {
      throw new ValidationDomainException(
        `${fieldName} must not exceed ${maxLength} characters.`,
      );
    }
    return trimmed;
  }

  private static requireNumber(
    value: number | null | undefined,
    fieldName: string,
  ): number {
    if (value === undefined || value === null) {
      throw new ValidationDomainException(`${fieldName} is required.`);
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid number.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalText(value?: string | null): string | null {
    if (value === undefined || value === null) return null;
    const trimmed = String(value).trim();
    return trimmed === '' ? null : trimmed;
  }

  private static normalizeOptionalInt(
    value: number | null | undefined,
    fieldName: string,
  ): number | null {
    if (value === undefined || value === null) return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid integer.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalFloat(
    value: number | null | undefined,
    fieldName: string,
  ): number | null {
    if (value === undefined || value === null) return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid number.`,
      );
    }
    return parsed;
  }

  private static normalizeOptionalIsoDate(
    value: string | null | undefined,
    fieldName: string,
  ): string | null {
    if (value === undefined || value === null) return null;
    const trimmed = String(value).trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new ValidationDomainException(
        `${fieldName} must be a valid ISO date string.`,
      );
    }
    return parsed.toISOString();
  }
}
