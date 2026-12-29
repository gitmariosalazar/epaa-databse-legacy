import { LegacyIncomeData } from '../../domain/entities/legacy-income-data.entity';
import type { LegacyIncomeDataSqlRow } from '../interfaces/sql/legacy-income-data.sql.interface';

function toNullableTrimmedString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function toNullableInt(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}

function toNullableFloat(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toNullableIsoDate(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export class LegacyIncomeDataSqlAdapter {
  public static toEntity(row: LegacyIncomeDataSqlRow): LegacyIncomeData {
    return LegacyIncomeData.reconstitute({
      codIngreso: Number(row.Cod_Ingreso),
      codClienteIngreso: String(row.CodCliente_Ingreso ?? '').trim(),
      codTituloDatos: String(row.Cod_Titulo_Datos ?? '').trim(),
      numeroTitulo: toNullableInt(row.NumeroTitulo),
      valorTitulo: Number(row.Valor_Titulo ?? 0),
      fechaIngreso:
        toNullableIsoDate(row.Fecha_Ingreso) ?? new Date().toISOString(),
      fechaVencimiento: toNullableIsoDate(row.Fecha_Vencimiento),
      fechaVencInteres: toNullableIsoDate(row.Fecha_Venc_Interes),
      fechaPago: toNullableIsoDate(row.Fecha_Pago),
      nombreEsp: toNullableTrimmedString(row.Nombre_Esp),
      comentario: toNullableTrimmedString(row.Comentario),
      direccion: toNullableTrimmedString(row.Direccion),
      userIngreso: String(row.User_Ingreso ?? '').trim(),
      userCobro: toNullableTrimmedString(row.User_Cobro),
      claveCatastral: toNullableTrimmedString(row.ClaveCatastral),
      avaluoComercial: toNullableFloat(row.Avaluo_Comercial),
      avaluoCatastral: toNullableFloat(row.Avaluo_Catastral),
      baseImponible: toNullableFloat(row.Base_Imponible),
      estadoIngreso: toNullableTrimmedString(row.Estado_Ingreso),
      tipoDeIngreso: toNullableTrimmedString(row.Tipo_De_Ingreso),
      descuentos: toNullableFloat(row.Descuentos),
      recargoOld: toNullableFloat(row.Recargo_old),
      intereses: toNullableFloat(row.Intereses),
      numTramite: toNullableTrimmedString(row.Num_tramite),
      codAdoquinado: toNullableTrimmedString(row.Cod_Adoquinado),
      cuotaDel: toNullableInt(row.Cuota_Del),
      nombre: toNullableTrimmedString(row.nombre),
      recargoReg: toNullableFloat(row.Recargo_REG),
      notificacion: toNullableInt(row.Notificacion),
      citacion: toNullableInt(row.Citacion),
      comentario1: toNullableTrimmedString(row.Comentario1),
      recaudador: toNullableTrimmedString(row.Recaudador),
      fechaEmision: toNullableIsoDate(row.fechaEmision),
      claveCatastralAux: toNullableTrimmedString(row.ClaveCatastralAux),
      direccionAux: toNullableTrimmedString(row.direccionAux),
      comentario2: toNullableTrimmedString(row.Comentario2),
      indicadorReconexion: toNullableInt(row.IndicadorReconexion),
      idObraPredio: toNullableInt(row.IdObraPredio),
      formaDePago: toNullableTrimmedString(row.FormaDePago),
      iva: toNullableFloat(row.IVA),
      fechaPagoAux: toNullableTrimmedString(row.FechaPagoAux),
      estadoImpresion: toNullableInt(row.EstadoImpresion),
      fechaImpresion: toNullableIsoDate(row.FechaImpresion),
      numeroImpresion: toNullableInt(row.NumeroImpresion),
      secuenciaAcometida: toNullableInt(row.SecuenciaAcometida),
      valorTerceros: toNullableFloat(row.ValorTerceros),
      tipoCliente: toNullableInt(row.TipoCliente),
      numeroFacturaSerie: toNullableTrimmedString(row.NumeroFacturaSerie),
      numeroSerie: toNullableTrimmedString(row.NumeroSerie),
      numeroFactura: toNullableTrimmedString(row.NumeroFactura),
      autorizacion: toNullableTrimmedString(row.Autorizacion),
      generadoXml: toNullableTrimmedString(row.generadoXML),
      condonacion: toNullableFloat(row.condonacion),
      interesMejoras: toNullableFloat(row.interes_mejoras),
      interesMejorasNc: toNullableFloat(row.interes_mejoras_nc),
      multasMejoras: toNullableFloat(row.multas_mejoras),
      multasMejorasAct: toNullableFloat(row.multas_mejoras_act),
      numeroXml: toNullableTrimmedString(row.numeroxml),
      condonado: toNullableTrimmedString(row.condonado),
      fechaFactura: toNullableIsoDate(row.fecha_factura),
      fechaFacturaMultas: toNullableIsoDate(row.fecha_factura_multas),
      convenio: toNullableTrimmedString(row.convenio),
      fechaCompensacion: toNullableIsoDate(row.fecha_compensacion),
      codIngresoMejoras: toNullableTrimmedString(row.cod_ingreso_mejoras),
      multaReconexcion: toNullableFloat(row.multa_reconexcion),
      recargo: toNullableFloat(row.Recargo),
      tasaBasura: toNullableFloat(row.tasa_basura),
      tasaBasuraAnterior: toNullableFloat(row.tasa_basura_anterior),
      descuentoTb: toNullableFloat(row.descuento_tb),
      usuarioUltimaActualizacionTasa: toNullableTrimmedString(
        row.usuario_ultima_actualizacion_tasa,
      ),
      tasaBasuraAnteriorOficial: toNullableFloat(
        row.tasa_basura_anterior_oficial,
      ),
      saldoFavorClienteOficial: toNullableFloat(
        row.saldo_favor_cliente_oficial,
      ),
      saldoFavorEmpresa: toNullableFloat(row.saldo_favor_empresa),
      tasaBMarzo: toNullableFloat(row.tasaB_marzo),
      tasaBasuraDespuesConvenio: toNullableFloat(
        row.tasa_basura_despues_convenio,
      ),
    });
  }

  public static toEntityList(
    rows: readonly LegacyIncomeDataSqlRow[],
  ): LegacyIncomeData[] {
    return rows.map((row) => LegacyIncomeDataSqlAdapter.toEntity(row));
  }
}
