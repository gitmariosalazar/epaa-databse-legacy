import { TankAnalyticsFilter } from '../../../../domain/value-objects/tank-analytics-filter.vo';

function escapeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

export class TankAnalyticsSQLServer2000Queries {
  public static buildMonthlySummaryQuery(filter: TankAnalyticsFilter): string {
    const safeYear = Math.trunc(filter.year);
    const escapedTankCode = escapeSqlLiteral(filter.tankCode);
    const decemberCondition = filter.excludeDecember
      ? "AND UPPER(LTRIM(RTRIM(l.Mes))) <> 'DICIEMBRE'"
      : '';

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Anio INT;
      SET @Anio = ${safeYear};
      DECLARE @CodigoTanque VARCHAR(100);
      SET @CodigoTanque = '${escapedTankCode}';

      IF OBJECT_ID('tempdb..#tm_acometidas') IS NOT NULL DROP TABLE #tm_acometidas;
      IF OBJECT_ID('tempdb..#tm_lecturas')   IS NOT NULL DROP TABLE #tm_lecturas;

      SELECT DISTINCT
          LTRIM(RTRIM(acometida_id)) AS clave_limpia
      INTO #tm_acometidas
      FROM dbo.acometidas_tanque_atuntaqui WITH (NOLOCK)
      WHERE UPPER(LTRIM(RTRIM(codigo_tanque))) = UPPER(@CodigoTanque)
        AND acometida_id IS NOT NULL;

      CREATE UNIQUE CLUSTERED INDEX IX_tm_acometidas ON #tm_acometidas (clave_limpia);

      SELECT
          a.clave_limpia AS ClaveCatastral,
          UPPER(LTRIM(RTRIM(l.Mes))) AS mes_consumo,
          l.CodigoIngresoARentas,
          COALESCE(l.LecturaActual, 0) - COALESCE(l.LecturaAnterior, 0) AS consumo_m3
      INTO #tm_lecturas
      FROM #tm_acometidas a
      INNER JOIN dbo.AP_LECTURAS l WITH (NOLOCK)
          ON l.ClaveCatastral = a.clave_limpia
      WHERE l.Anio = @Anio
        ${decemberCondition};

      CREATE CLUSTERED INDEX IX_tm_lecturas_cod ON #tm_lecturas (CodigoIngresoARentas);

      SELECT
          l.mes_consumo,
          COUNT(DISTINCT l.ClaveCatastral) AS acometidas_leidas,
          SUM(l.consumo_m3) AS consumo_total_m3,
          AVG(CAST(l.consumo_m3 AS DECIMAL(10, 2))) AS consumo_promedio_m3,
          MAX(l.consumo_m3) AS consumo_maximo_m3,
          SUM(CASE WHEN l.consumo_m3 = 0 THEN 1 ELSE 0 END) AS lecturas_consumo_cero,
          SUM(COALESCE(di.Valor_Titulo, 0)) AS total_facturado_agua,
          SUM(COALESCE(di.ValorTerceros, 0)) AS total_facturado_terceros,
          SUM(COALESCE(di.Recargo, 0)) AS recargos_generados,
          SUM(COALESCE(di.Intereses, 0)) AS total_facturado_intereses,
          SUM(
              COALESCE(di.Valor_Titulo, 0) + COALESCE(di.ValorTerceros, 0) +
              COALESCE(di.Recargo, 0) + COALESCE(di.Intereses, 0)
          ) AS total_facturado_mes,
          SUM(CASE WHEN di.Fecha_Pago IS NOT NULL THEN
              COALESCE(di.Valor_Titulo, 0) + COALESCE(di.ValorTerceros, 0) +
              COALESCE(di.Recargo, 0) + COALESCE(di.Intereses, 0)
          ELSE 0 END) AS monto_recaudado_mes,
          SUM(CASE WHEN di.Fecha_Pago IS NOT NULL THEN 1 ELSE 0 END) AS facturas_pagadas,
          SUM(CASE WHEN di.Fecha_Pago IS NULL THEN 1 ELSE 0 END) AS facturas_pendientes_mora,
          SUM(CASE WHEN di.Fecha_Pago IS NULL THEN
              COALESCE(di.Valor_Titulo, 0) + COALESCE(di.ValorTerceros, 0) +
              COALESCE(di.Recargo, 0) + COALESCE(di.Intereses, 0)
          ELSE 0 END) AS saldo_mora_mes
      FROM #tm_lecturas l
      INNER JOIN dbo.Datos_ingreso di WITH (NOLOCK)
          ON di.Cod_Ingreso = l.CodigoIngresoARentas
      WHERE di.Cod_Titulo_Datos = 'AGP'
      GROUP BY l.mes_consumo
      ORDER BY
          CASE l.mes_consumo
              WHEN 'ENERO'      THEN 1
              WHEN 'FEBRERO'    THEN 2
              WHEN 'MARZO'      THEN 3
              WHEN 'ABRIL'      THEN 4
              WHEN 'MAYO'       THEN 5
              WHEN 'JUNIO'      THEN 6
              WHEN 'JULIO'      THEN 7
              WHEN 'AGOSTO'     THEN 8
              WHEN 'SEPTIEMBRE' THEN 9
              WHEN 'OCTUBRE'    THEN 10
              WHEN 'NOVIEMBRE'  THEN 11
              WHEN 'DICIEMBRE'  THEN 12
              ELSE 99
          END ASC;

      DROP TABLE #tm_lecturas;
      DROP TABLE #tm_acometidas;
    `;
  }

  public static buildConnectionsDetailQuery(
    filter: TankAnalyticsFilter,
  ): string {
    const safeYear = Math.trunc(filter.year);
    const escapedTankCode = escapeSqlLiteral(filter.tankCode);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Anio INT;
      SET @Anio = ${safeYear};
      DECLARE @CodigoTanque VARCHAR(100);
      SET @CodigoTanque = '${escapedTankCode}';

      IF OBJECT_ID('tempdb..#td_acometidas_det') IS NOT NULL DROP TABLE #td_acometidas_det;
      IF OBJECT_ID('tempdb..#td_acometidas')     IS NOT NULL DROP TABLE #td_acometidas;
      IF OBJECT_ID('tempdb..#td_lecturas')       IS NOT NULL DROP TABLE #td_lecturas;
      IF OBJECT_ID('tempdb..#td_facturas')       IS NOT NULL DROP TABLE #td_facturas;
      IF OBJECT_ID('tempdb..#td_hist')           IS NOT NULL DROP TABLE #td_hist;
      IF OBJECT_ID('tempdb..#td_mora')           IS NOT NULL DROP TABLE #td_mora;
      IF OBJECT_ID('tempdb..#td_di_info')        IS NOT NULL DROP TABLE #td_di_info;
      IF OBJECT_ID('tempdb..#td_faltantes')      IS NOT NULL DROP TABLE #td_faltantes;

      SELECT DISTINCT
          handle,
          nombre_sector,
          acometida_id,
          LTRIM(RTRIM(acometida_id)) AS clave_limpia
      INTO #td_acometidas_det
      FROM dbo.acometidas_tanque_atuntaqui WITH (NOLOCK)
      WHERE UPPER(LTRIM(RTRIM(codigo_tanque))) = UPPER(@CodigoTanque);

      CREATE CLUSTERED INDEX IX_td_acom_det ON #td_acometidas_det (clave_limpia);

      SELECT DISTINCT clave_limpia
      INTO #td_acometidas
      FROM #td_acometidas_det
      WHERE clave_limpia IS NOT NULL;

      CREATE UNIQUE CLUSTERED INDEX IX_td_acom ON #td_acometidas (clave_limpia);

      SELECT
          a.clave_limpia AS ClaveCatastral,
          l.CodigoIngresoARentas,
          l.LecturaAnterior,
          l.LecturaActual,
          COALESCE(l.LecturaActual, 0) - COALESCE(l.LecturaAnterior, 0) AS consumo_m3,
          l.Novedad
      INTO #td_lecturas
      FROM #td_acometidas a
      INNER JOIN dbo.AP_LECTURAS l WITH (NOLOCK)
          ON l.ClaveCatastral = a.clave_limpia
      WHERE l.Anio = @Anio;

      CREATE CLUSTERED INDEX IX_td_lec_cod   ON #td_lecturas (CodigoIngresoARentas);
      CREATE NONCLUSTERED INDEX IX_td_lec_clave ON #td_lecturas (ClaveCatastral, CodigoIngresoARentas);

      SELECT
          l.ClaveCatastral,
          di.Fecha_Ingreso,
          di.Fecha_Pago,
          di.CodCliente_Ingreso,
          di.nombre,
          COALESCE(di.Valor_Titulo, 0)  AS Valor_Titulo,
          COALESCE(di.ValorTerceros, 0) AS ValorTerceros,
          COALESCE(di.Recargo, 0)       AS Recargo,
          COALESCE(di.Intereses, 0)     AS Intereses,
          COALESCE(di.Valor_Titulo, 0) + COALESCE(di.ValorTerceros, 0) +
          COALESCE(di.Recargo, 0) + COALESCE(di.Intereses, 0) AS total_factura
      INTO #td_facturas
      FROM #td_lecturas l
      INNER JOIN dbo.Datos_ingreso di WITH (NOLOCK)
          ON di.Cod_Ingreso = l.CodigoIngresoARentas
      WHERE di.Cod_Titulo_Datos = 'AGP';

      CREATE CLUSTERED INDEX IX_td_fac_clave ON #td_facturas (ClaveCatastral);

      SELECT
          ClaveCatastral,
          COUNT(*) AS meses_leidos,
          SUM(consumo_m3) AS consumo_acumulado,
          AVG(CAST(consumo_m3 AS DECIMAL(10, 2))) AS promedio_m3,
          SUM(CASE
              WHEN Novedad IS NOT NULL
               AND LTRIM(RTRIM(Novedad)) <> ''
               AND UPPER(LTRIM(RTRIM(Novedad))) <> 'NORMAL'
              THEN 1 ELSE 0
          END) AS novedades,
          MAX(CodigoIngresoARentas) AS max_cod_ingreso
      INTO #td_hist
      FROM #td_lecturas
      GROUP BY ClaveCatastral;

      CREATE UNIQUE CLUSTERED INDEX IX_td_hist ON #td_hist (ClaveCatastral);

      SELECT
          ClaveCatastral,
          COUNT(*) AS meses_en_mora,
          MIN(Fecha_Ingreso) AS fecha_factura_mas_antigua,
          SUM(Valor_Titulo + ValorTerceros) AS deuda_agua_capital,
          SUM(Recargo + Intereses) AS deuda_recargos_intereses,
          SUM(total_factura) AS deuda_total_mora
      INTO #td_mora
      FROM #td_facturas
      WHERE Fecha_Pago IS NULL
      GROUP BY ClaveCatastral;

      CREATE UNIQUE CLUSTERED INDEX IX_td_mora ON #td_mora (ClaveCatastral);

      SELECT
          ClaveCatastral,
          MAX(CodCliente_Ingreso) AS cedula_titular,
          MAX(nombre) AS titular
      INTO #td_di_info
      FROM #td_facturas
      GROUP BY ClaveCatastral;

      CREATE UNIQUE CLUSTERED INDEX IX_td_di_info ON #td_di_info (ClaveCatastral);

      SELECT a.clave_limpia
      INTO #td_faltantes
      FROM #td_acometidas a
      LEFT JOIN #td_di_info d ON d.ClaveCatastral = a.clave_limpia
      WHERE d.ClaveCatastral IS NULL;

      IF EXISTS (SELECT 1 FROM #td_faltantes)
      BEGIN
          CREATE UNIQUE CLUSTERED INDEX IX_td_falt ON #td_faltantes (clave_limpia);

          INSERT INTO #td_di_info (ClaveCatastral, cedula_titular, titular)
          SELECT
              f.clave_limpia,
              MAX(di.CodCliente_Ingreso),
              MAX(di.nombre)
          FROM #td_faltantes f
          INNER JOIN dbo.Datos_ingreso di WITH (NOLOCK)
              ON di.ClaveCatastral = f.clave_limpia
          WHERE di.Cod_Titulo_Datos = 'AGP'
          GROUP BY f.clave_limpia;
      END

      SELECT
          t.handle,
          t.nombre_sector,
          t.acometida_id,
          di_info.cedula_titular,
          di_info.titular,
          ult_lec.LecturaAnterior AS ultima_lectura_anterior,
          ult_lec.LecturaActual AS ultima_lectura_actual,
          ISNULL(ult_lec.consumo_m3, 0) AS ultimo_consumo_m3,
          ult_lec.Novedad AS ultima_novedad,
          ISNULL(hist.promedio_m3, 0) AS promedio_mensual_m3,
          ISNULL(ult_lec.consumo_m3, 0) - ISNULL(hist.promedio_m3, 0) AS desviacion_vs_promedio_m3,
          ISNULL(hist.consumo_acumulado, 0) AS consumo_acumulado_m3,
          ISNULL(hist.meses_leidos, 0) AS meses_leidos,
          ISNULL(hist.novedades, 0) AS cant_novedades,
          ISNULL(mora.meses_en_mora, 0) AS facturas_en_mora,
          mora.fecha_factura_mas_antigua,
          ISNULL(mora.deuda_agua_capital, 0) AS deuda_agua_capital,
          ISNULL(mora.deuda_recargos_intereses, 0) AS deuda_recargos_intereses,
          ISNULL(mora.deuda_total_mora, 0) AS deuda_total_mora
      FROM #td_acometidas_det t
      LEFT JOIN #td_di_info di_info
          ON t.clave_limpia = di_info.ClaveCatastral
      LEFT JOIN #td_hist hist
          ON t.clave_limpia = hist.ClaveCatastral
      LEFT JOIN #td_lecturas ult_lec
          ON ult_lec.ClaveCatastral = hist.ClaveCatastral
         AND ult_lec.CodigoIngresoARentas = hist.max_cod_ingreso
      LEFT JOIN #td_mora mora
          ON t.clave_limpia = mora.ClaveCatastral
      ORDER BY deuda_total_mora DESC, ultimo_consumo_m3 DESC;

      DROP TABLE #td_faltantes;
      DROP TABLE #td_di_info;
      DROP TABLE #td_mora;
      DROP TABLE #td_hist;
      DROP TABLE #td_facturas;
      DROP TABLE #td_lecturas;
      DROP TABLE #td_acometidas;
      DROP TABLE #td_acometidas_det;
    `;
  }
}
