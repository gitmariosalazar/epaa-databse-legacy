export interface LegacyIncomeDataSqlRow {
  readonly Cod_Ingreso: number | string;
  readonly CodCliente_Ingreso: string;
  readonly Cod_Titulo_Datos: string;
  readonly NumeroTitulo: number | string | null;
  readonly Valor_Titulo: number | string;
  readonly Fecha_Ingreso: Date | string;
  readonly Fecha_Vencimiento: Date | string | null;
  readonly Fecha_Venc_Interes: Date | string | null;
  readonly Fecha_Pago: Date | string | null;
  readonly Nombre_Esp: string | null;
  readonly Comentario: string | null;
  readonly Direccion: string | null;
  readonly User_Ingreso: string;
  readonly User_Cobro: string | null;
  readonly ClaveCatastral: string | null;
  readonly Avaluo_Comercial: number | string | null;
  readonly Avaluo_Catastral: number | string | null;
  readonly Base_Imponible: number | string | null;
  readonly Estado_Ingreso: string | null;
  readonly Tipo_De_Ingreso: string | null;
  readonly Descuentos: number | string | null;
  readonly Recargo_old: number | string | null;
  readonly Intereses: number | string | null;
  readonly Num_tramite: string | null;
  readonly Cod_Adoquinado: string | null;
  readonly Cuota_Del: number | string | null;
  readonly nombre: string | null;
  readonly Recargo_REG: number | string | null;
  readonly Notificacion: number | string | null;
  readonly Citacion: number | string | null;
  readonly Comentario1: string | null;
  readonly Recaudador: string | null;
  readonly fechaEmision: Date | string | null;
  readonly ClaveCatastralAux: string | null;
  readonly direccionAux: string | null;
  readonly Comentario2: string | null;
  readonly IndicadorReconexion: number | string | null;
  readonly IdObraPredio: number | string | null;
  readonly FormaDePago: string | null;
  readonly IVA: number | string | null;
  readonly FechaPagoAux: string | null;
  readonly EstadoImpresion: number | string | null;
  readonly FechaImpresion: Date | string | null;
  readonly NumeroImpresion: number | string | null;
  readonly SecuenciaAcometida: number | string | null;
  readonly ValorTerceros: number | string | null;
  readonly TipoCliente: number | string | null;
  readonly NumeroFacturaSerie: string | null;
  readonly NumeroSerie: string | null;
  readonly NumeroFactura: string | null;
  readonly Autorizacion: string | null;
  readonly generadoXML: string | null;
  readonly condonacion: number | string | null;
  readonly interes_mejoras: number | string | null;
  readonly interes_mejoras_nc: number | string | null;
  readonly multas_mejoras: number | string | null;
  readonly multas_mejoras_act: number | string | null;
  readonly numeroxml: string | null;
  readonly condonado: string | null;
  readonly fecha_factura: Date | string | null;
  readonly fecha_factura_multas: Date | string | null;
  readonly convenio: string | null;
  readonly fecha_compensacion: Date | string | null;
  readonly cod_ingreso_mejoras: string | null;
  readonly multa_reconexcion: number | string | null;
  readonly Recargo: number | string | null;
  readonly tasa_basura: number | string | null;
  readonly tasa_basura_anterior: number | string | null;
  readonly descuento_tb: number | string | null;
  readonly usuario_ultima_actualizacion_tasa: string | null;
  readonly tasa_basura_anterior_oficial: number | string | null;
  readonly saldo_favor_cliente_oficial: number | string | null;
  readonly saldo_favor_empresa: number | string | null;
  readonly tasaB_marzo: number | string | null;
  readonly tasa_basura_despues_convenio: number | string | null;
}

export interface IdentityCheckSqlRow {
  readonly is_identity: number | string | null;
}

export interface GeneratedIdSqlRow {
  readonly cod_ingreso: number | string | null;
}
