import { RpcException } from '@nestjs/microservices';
import { statusCode } from '../../../../../../../settings/environments/status-code';

/**
 * Validates and normalizes an input date string into strict SQL Server 112 format (`YYYYMMDD`).
 * Accepts `YYYY-MM-DD`, `YYYYMMDD`, or ISO-8601 strings (`YYYY-MM-DDTHH:mm:ss...`).
 * Guarantees SQL-injection safety and valid calendar dates.
 */
export function normalizeFacilitoDate(rawDate: string): string {
  const trimmed = (rawDate ?? '').trim();
  const datePart = trimmed.includes('T')
    ? trimmed.split('T')[0]
    : trimmed.split(' ')[0];
  const compact = datePart.replace(/-/g, '');

  if (!/^\d{8}$/.test(compact)) {
    throw new RpcException({
      statusCode: statusCode.BAD_REQUEST,
      message: `Invalid date format "${rawDate}". Expected YYYY-MM-DD or YYYYMMDD.`,
    });
  }

  const year = Number(compact.slice(0, 4));
  const month = Number(compact.slice(4, 6));
  const day = Number(compact.slice(6, 8));
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new RpcException({
      statusCode: statusCode.BAD_REQUEST,
      message: `Invalid calendar date "${rawDate}".`,
    });
  }

  return compact;
}

/**
 * Builds the SQL Server 2000/2022 compatible grouped Facilito collection report query
 * for a single closing date (16:00 previous day -> 15:59:59.997 closing day).
 */
export function buildFacilitoGroupedReportByDateQuery(
  compactDate: string,
): string {
  return `
    SET NOCOUNT ON;
    SET ANSI_WARNINGS OFF;

    DECLARE @FechaDesde     DATETIME
    DECLARE @FechaHasta     DATETIME
    DECLARE @FacilitoInicio DATETIME
    DECLARE @FacilitoFin    DATETIME

    SET @FechaDesde     = CONVERT(DATETIME, '${compactDate}', 112)
    SET @FechaHasta     = CONVERT(DATETIME, '${compactDate}', 112)

    SET @FacilitoInicio = DATEADD(HOUR, -8, @FechaDesde)
    SET @FacilitoFin    = DATEADD(HOUR, 16, @FechaHasta)

    IF OBJECT_ID('tempdb..#di') IS NOT NULL
        DROP TABLE #di;

    SELECT
        Cod_Ingreso,
        DATEADD(DAY, DATEDIFF(DAY, 0, Fecha_Pago), 0)
        + CASE
              WHEN ISDATE(LTRIM(RTRIM(FechaPagoAux))) = 1
              THEN CONVERT(DATETIME, CONVERT(VARCHAR(8), CONVERT(DATETIME, LTRIM(RTRIM(FechaPagoAux))), 108), 108)
              ELSE CONVERT(DATETIME, 0)
          END                                               AS fecha_hora_pago,
        CONVERT(DATETIME, NULL)                             AS biz_date,
        User_Cobro                                          AS collector,
        Cod_Titulo_Datos                                    AS title_code,
        FormaDePago                                         AS payment_method,
        Estado_Ingreso                                      AS status,
        Valor_Titulo,
        ValorTerceros,
        Recargo,
        Intereses,
        tasa_basura,
        descuento_tb
    INTO #di
    FROM Datos_ingreso WITH (NOLOCK)
    WHERE User_Cobro = 'Facilito'
      AND Fecha_Pago >= DATEADD(DAY, -1, @FechaDesde)
      AND Fecha_Pago <  DATEADD(DAY,  1, @FechaHasta);

    DELETE FROM #di
    WHERE fecha_hora_pago <  @FacilitoInicio
       OR fecha_hora_pago >= @FacilitoFin;

    UPDATE #di
    SET biz_date = DATEADD(DAY, DATEDIFF(DAY, 0, DATEADD(HOUR, 8, fecha_hora_pago)), 0);

    CREATE CLUSTERED INDEX IX_di_cod ON #di (Cod_Ingreso);

    SELECT
        CONVERT(VARCHAR(8),  i.biz_date, 112)                                        AS [day],
        CONVERT(VARCHAR(10), i.biz_date, 120)                                        AS [date],
        i.collector,
        i.title_code,
        i.payment_method,
        i.status,
        ROUND(i.title_value,               2)                                        AS title_value,
        ROUND(i.third_party_value,         2)                                        AS third_party_value,
        ROUND(i.surcharge_value,           2)                                        AS surcharge_value,
        ROUND(i.interest_value,            2)                                        AS interest_value,
        ROUND(i.trash_rate_value,          2)                                        AS trash_rate_value,
        ROUND(i.discount_trash_rate_value, 2)                                        AS discount_trash_rate_value,
        ROUND(i.total_value,               2)                                        AS total_value,
        i.record_count,
        ROUND(COALESCE(d.detail_value, 0), 2)                                        AS detail_value,
        CASE
            WHEN ABS((i.title_value + i.trash_rate_value) - COALESCE(d.detail_value, 0)) < 0.01
            THEN 'OK'
            ELSE 'DIFERENCIA'
        END                                                                          AS validate,
        ROUND((i.title_value + i.trash_rate_value) - COALESCE(d.detail_value, 0), 2) AS difference
    FROM (
        SELECT
            biz_date,
            collector,
            title_code,
            payment_method,
            status,
            SUM(COALESCE(Valor_Titulo,  0))                                          AS title_value,
            SUM(COALESCE(ValorTerceros, 0))                                          AS third_party_value,
            SUM(COALESCE(Recargo,       0))                                          AS surcharge_value,
            SUM(COALESCE(Intereses,     0))                                          AS interest_value,
            SUM(COALESCE(tasa_basura,   0))                                          AS trash_rate_value,
            SUM(COALESCE(descuento_tb,  0))                                          AS discount_trash_rate_value,
            SUM(
                COALESCE(Valor_Titulo,  0) +
                COALESCE(ValorTerceros, 0) +
                COALESCE(Recargo,       0) +
                COALESCE(Intereses,     0) +
                COALESCE(tasa_basura,   0) -
                COALESCE(descuento_tb,  0)
            )                                                                        AS total_value,
            COUNT(Cod_Ingreso)                                                       AS record_count
        FROM #di
        GROUP BY
            biz_date, collector, title_code, payment_method, status
    ) i
    LEFT JOIN (
        SELECT
            di.biz_date,
            di.collector,
            di.title_code,
            di.payment_method,
            di.status,
            SUM(COALESCE(v.Valor, 0))                                                AS detail_value
        FROM #di di
        INNER JOIN Valor v WITH (NOLOCK)
            ON di.Cod_Ingreso = v.cod_Ingreso
        GROUP BY
            di.biz_date, di.collector, di.title_code, di.payment_method, di.status
    ) d
        ON  i.biz_date  = d.biz_date
        AND i.collector = d.collector
        AND (i.title_code     = d.title_code     OR (i.title_code     IS NULL AND d.title_code     IS NULL))
        AND (i.payment_method = d.payment_method OR (i.payment_method IS NULL AND d.payment_method IS NULL))
        AND (i.status         = d.status         OR (i.status         IS NULL AND d.status         IS NULL))
    ORDER BY
        i.biz_date,
        i.collector,
        i.title_code,
        i.payment_method;

    DROP TABLE #di;
  `;
}

/**
 * Builds the SQL Server 2000/2022 compatible invoice-level Facilito collection detail query
 * for a single closing date (16:00 previous day -> 15:59:59.997 closing day).
 */
export function buildFacilitoDailyCollectionDetailByDateQuery(
  compactDate: string,
): string {
  return `
    SET NOCOUNT ON;
    SET ANSI_WARNINGS OFF;

    DECLARE @FechaDesde     DATETIME
    DECLARE @FechaHasta     DATETIME
    DECLARE @FacilitoInicio DATETIME
    DECLARE @FacilitoFin    DATETIME

    SET @FechaDesde     = CONVERT(DATETIME, '${compactDate}', 112)
    SET @FechaHasta     = CONVERT(DATETIME, '${compactDate}', 112)

    SET @FacilitoInicio = DATEADD(HOUR, -8, @FechaDesde)
    SET @FacilitoFin    = DATEADD(HOUR, 16, @FechaHasta)

    IF OBJECT_ID('tempdb..#di') IS NOT NULL
        DROP TABLE #di;

    SELECT
        Cod_Ingreso,
        CodCliente_Ingreso                                  AS client_id,
        LTRIM(RTRIM(nombre))                                AS client_name,
        LTRIM(RTRIM(ClaveCatastral))                        AS cadastral_key,
        Cod_Titulo_Datos                                    AS title_code,
        NumeroTitulo                                        AS title_number,
        LTRIM(RTRIM(NumeroSerie))                           AS invoice_series,
        LTRIM(RTRIM(NumeroFactura))                         AS invoice_number,
        DATEADD(DAY, DATEDIFF(DAY, 0, Fecha_Pago), 0)
        + CASE
              WHEN ISDATE(LTRIM(RTRIM(FechaPagoAux))) = 1
              THEN CONVERT(DATETIME, CONVERT(VARCHAR(8), CONVERT(DATETIME, LTRIM(RTRIM(FechaPagoAux))), 108), 108)
              ELSE CONVERT(DATETIME, 0)
          END                                               AS fecha_hora_pago,
        CONVERT(DATETIME, NULL)                             AS biz_date,
        User_Cobro                                          AS collector,
        FormaDePago                                         AS payment_method,
        Estado_Ingreso                                      AS status,
        COALESCE(Valor_Titulo,  0)                          AS title_value,
        COALESCE(ValorTerceros, 0)                          AS third_party_value,
        COALESCE(Recargo,       0)                          AS surcharge_value,
        COALESCE(Intereses,     0)                          AS interest_value,
        COALESCE(tasa_basura,   0)                          AS trash_rate_value,
        COALESCE(descuento_tb,  0)                          AS discount_trash_rate_value
    INTO #di
    FROM Datos_ingreso WITH (NOLOCK)
    WHERE User_Cobro = 'Facilito'
      AND Fecha_Pago >= DATEADD(DAY, -1, @FechaDesde)
      AND Fecha_Pago <  DATEADD(DAY,  1, @FechaHasta);

    DELETE FROM #di
    WHERE fecha_hora_pago <  @FacilitoInicio
       OR fecha_hora_pago >= @FacilitoFin;

    UPDATE #di
    SET biz_date = DATEADD(DAY, DATEDIFF(DAY, 0, DATEADD(HOUR, 8, fecha_hora_pago)), 0);

    CREATE CLUSTERED INDEX IX_di_cod ON #di (Cod_Ingreso);

    SELECT
        CONVERT(VARCHAR(8),  i.biz_date, 112)                                        AS [day],
        CONVERT(VARCHAR(10), i.biz_date, 120)                                        AS [date],
        CONVERT(VARCHAR(19), i.fecha_hora_pago, 120)                                 AS payment_datetime,
        i.Cod_Ingreso                                                                AS income_code,
        i.client_id,
        i.client_name,
        i.cadastral_key,
        i.collector,
        i.title_code,
        i.title_number,
        i.invoice_series,
        i.invoice_number,
        i.payment_method,
        i.status,
        ROUND(i.title_value,               2)                                        AS title_value,
        ROUND(i.third_party_value,         2)                                        AS third_party_value,
        ROUND(i.surcharge_value,           2)                                        AS surcharge_value,
        ROUND(i.interest_value,            2)                                        AS interest_value,
        ROUND(i.trash_rate_value,          2)                                        AS trash_rate_value,
        ROUND(i.discount_trash_rate_value, 2)                                        AS discount_trash_rate_value,
        ROUND(
            i.title_value +
            i.third_party_value +
            i.surcharge_value +
            i.interest_value +
            i.trash_rate_value -
            i.discount_trash_rate_value, 2
        )                                                                            AS total_value,
        ROUND(COALESCE(d.detail_value, 0), 2)                                        AS detail_value,
        CASE
            WHEN ABS((i.title_value + i.trash_rate_value) - COALESCE(d.detail_value, 0)) < 0.01
            THEN 'OK'
            ELSE 'DIFERENCIA'
        END                                                                          AS validate,
        ROUND((i.title_value + i.trash_rate_value) - COALESCE(d.detail_value, 0), 2) AS difference
    FROM #di i
    LEFT JOIN (
        SELECT
            v.cod_Ingreso,
            SUM(COALESCE(v.Valor, 0))                                                AS detail_value
        FROM #di di
        INNER JOIN Valor v WITH (NOLOCK)
            ON di.Cod_Ingreso = v.cod_Ingreso
        GROUP BY v.cod_Ingreso
    ) d
        ON i.Cod_Ingreso = d.cod_Ingreso
    ORDER BY
        i.biz_date,
        i.fecha_hora_pago,
        i.Cod_Ingreso;

    DROP TABLE #di;
  `;
}
