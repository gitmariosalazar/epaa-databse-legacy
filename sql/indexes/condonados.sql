/*
===============================================================================
  CONDONED DEBT ANALYTICS & LOOKUP QUERIES (SQL Server 2000 & 2022 Compatible)
  Table: dbo.Datos_ingreso ONLY (NO joins, NO tasa_basura)
  Default Range: Fecha_Ingreso >= '20130105' AND Fecha_Ingreso < '20180330'
  Filter: condonado = 1, unpaid (Fecha_Pago IS NULL, Estado_Ingreso IS NULL,
          convenio IS NULL, Fecha_Venc_Interes < @Corte)
===============================================================================
*/

/* ----------------------------------------------------------------------------
   1. EXECUTIVE KPI SUMMARY
---------------------------------------------------------------------------- */
SET NOCOUNT ON;

DECLARE @Corte DATETIME;
SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

SELECT
    COUNT(DISTINCT base.CodCliente_Ingreso)                              AS total_clients,
    COUNT(DISTINCT base.ClaveCatastral)                                  AS total_cadastral_keys,
    COUNT(*)                                                             AS total_accounts,
    COALESCE(SUM(base.months_past_due), 0)                               AS total_overdue_bills,
    COALESCE(SUM(base.total_epaa_value), 0)                              AS total_epaa_value,
    COALESCE(SUM(base.total_third_party_value), 0)                       AS total_third_party_value,
    COALESCE(SUM(base.total_old_improvements_interest), 0)               AS total_old_improvements_interest,
    COALESCE(SUM(base.total_surcharge), 0)                               AS total_surcharge,
    COALESCE(SUM(base.total_old_surcharge), 0)                           AS total_old_surcharge,
    COALESCE(SUM(base.total_debt_amount), 0)                             AS total_debt_amount,
    COALESCE(AVG(CAST(base.months_past_due AS DECIMAL(10, 2))), 0)       AS average_months_past_due,
    COALESCE(MIN(base.months_past_due), 0)                               AS min_months_past_due,
    COALESCE(MAX(base.months_past_due), 0)                               AS max_months_past_due,
    COALESCE(
        CAST(AVG(CAST(base.total_debt_amount AS DECIMAL(18, 2))) AS DECIMAL(18, 2)),
        0
    )                                                                    AS average_debt_per_account,
    COALESCE(MAX(base.total_debt_amount), 0)                             AS max_debt_per_account,
    COALESCE(SUM(CASE WHEN base.months_past_due = 1  THEN 1 ELSE 0 END), 0) AS accounts_with_single_month,
    COALESCE(SUM(CASE WHEN base.months_past_due >= 6  THEN 1 ELSE 0 END), 0) AS accounts_over_6_months,
    COALESCE(SUM(CASE WHEN base.months_past_due >= 12 THEN 1 ELSE 0 END), 0) AS accounts_over_12_months,
    COALESCE(SUM(CASE WHEN base.months_past_due >= 24 THEN 1 ELSE 0 END), 0) AS accounts_over_24_months,
    MIN(base.emision_date_more_old)                                      AS oldest_emission_date,
    MAX(base.emision_date_more_recent)                                   AS newest_emission_date,
    MIN(base.due_date_more_old)                                          AS oldest_due_date,
    MAX(base.due_date_more_recent)                                       AS newest_due_date,
    COALESCE(MAX(DATEDIFF(day, base.due_date_more_old, @Corte)), 0)      AS max_days_since_due,
    COALESCE(MAX(DATEDIFF(day, base.emision_date_more_old, @Corte)), 0)  AS max_days_since_emission
FROM (
    SELECT
        di.ClaveCatastral,
        di.CodCliente_Ingreso,
        COUNT(di.Cod_Ingreso)                             AS months_past_due,
        SUM(COALESCE(di.Valor_Titulo, 0))                 AS total_epaa_value,
        SUM(COALESCE(di.ValorTerceros, 0))                AS total_third_party_value,
        SUM(COALESCE(di.interes_mejoras, 0))              AS total_old_improvements_interest,
        SUM(COALESCE(di.Recargo, 0))                      AS total_surcharge,
        SUM(COALESCE(di.Recargo_old, 0))                  AS total_old_surcharge,
        SUM(
            COALESCE(di.Valor_Titulo, 0) +
            COALESCE(di.interes_mejoras, 0) +
            COALESCE(di.Recargo, 0)
        )                                                 AS total_debt_amount,
        MIN(di.Fecha_Ingreso)                             AS emision_date_more_old,
        MAX(di.Fecha_Ingreso)                             AS emision_date_more_recent,
        MIN(di.Fecha_Venc_Interes)                        AS due_date_more_old,
        MAX(di.Fecha_Venc_Interes)                        AS due_date_more_recent
    FROM dbo.Datos_ingreso di WITH (NOLOCK)
    WHERE di.Fecha_Ingreso >= '20130105'
      AND di.Fecha_Ingreso < '20180330'
      AND di.condonado = 1
      AND di.Fecha_Pago IS NULL
      AND di.Estado_Ingreso IS NULL
      AND di.convenio IS NULL
      AND di.Fecha_Venc_Interes < @Corte
    GROUP BY
        di.ClaveCatastral,
        di.CodCliente_Ingreso
) AS base;

/* ----------------------------------------------------------------------------
   2. ACCOUNTS LIST & SEARCH BY CADASTRAL KEY OR CLIENT ID (ALL MONTHS >= 1)
---------------------------------------------------------------------------- */
SELECT
    di.ClaveCatastral                                 AS cadastral_key,
    di.CodCliente_Ingreso                             AS client_id,
    MAX(di.nombre)                                    AS name,
    COUNT(di.Cod_Ingreso)                             AS months_past_due,
    SUM(COALESCE(di.Valor_Titulo, 0))                 AS total_epaa_value,
    SUM(COALESCE(di.ValorTerceros, 0))                AS total_third_party_value,
    SUM(COALESCE(di.interes_mejoras, 0))              AS total_old_improvements_interest,
    SUM(COALESCE(di.Recargo, 0))                      AS total_surcharge,
    SUM(COALESCE(di.Recargo_old, 0))                  AS total_old_surcharge,
    SUM(
        COALESCE(di.Valor_Titulo, 0) +
        COALESCE(di.interes_mejoras, 0) +
        COALESCE(di.Recargo, 0)
    )                                                 AS total_debt_amount,
    MIN(di.Fecha_Ingreso)                             AS emision_date_more_old,
    MAX(di.Fecha_Ingreso)                             AS emision_date_more_recent,
    MIN(di.Fecha_Venc_Interes)                        AS due_date_more_old,
    MAX(di.Fecha_Venc_Interes)                        AS due_date_more_recent,
    DATEDIFF(day, MIN(di.Fecha_Venc_Interes), @Corte) AS days_since_due,
    DATEDIFF(day, MIN(di.Fecha_Ingreso), @Corte)      AS days_since_emission
FROM dbo.Datos_ingreso di WITH (NOLOCK)
WHERE di.Fecha_Ingreso >= '20130105'
  AND di.Fecha_Ingreso < '20180330'
  AND di.condonado = 1
  AND di.Fecha_Pago IS NULL
  AND di.Estado_Ingreso IS NULL
  AND di.convenio IS NULL
  AND di.Fecha_Venc_Interes < @Corte
  -- Optional search filters:
  -- AND di.ClaveCatastral = '17-0142'
  -- AND di.CodCliente_Ingreso = '1002345678'
GROUP BY
    di.ClaveCatastral,
    di.CodCliente_Ingreso
ORDER BY
    COUNT(di.Cod_Ingreso) DESC,
    di.CodCliente_Ingreso,
    di.ClaveCatastral;

/* ----------------------------------------------------------------------------
   3. ITEMIZED INVOICES DETAIL BY CADASTRAL KEY OR CLIENT ID (DRILL-DOWN)
---------------------------------------------------------------------------- */
SELECT
    di.Cod_Ingreso                                    AS income_code,
    di.ClaveCatastral                                 AS cadastral_key,
    di.CodCliente_Ingreso                             AS client_id,
    di.nombre                                         AS name,
    di.Direccion                                      AS address,
    di.Cod_Titulo_Datos                               AS title_code,
    di.Fecha_Ingreso                                  AS emission_date,
    di.Fecha_Venc_Interes                             AS due_date,
    di.User_Ingreso                                   AS emission_user,
    di.condonado                                      AS condoned_flag,
    COALESCE(di.Valor_Titulo, 0)                      AS epaa_value,
    COALESCE(di.ValorTerceros, 0)                     AS third_party_value,
    COALESCE(di.interes_mejoras, 0)                   AS old_improvements_interest,
    COALESCE(di.Recargo, 0)                           AS surcharge,
    COALESCE(di.Recargo_old, 0)                       AS old_surcharge,
    (
        COALESCE(di.Valor_Titulo, 0) +
        COALESCE(di.interes_mejoras, 0) +
        COALESCE(di.Recargo, 0)
    )                                                 AS total_debt_amount,
    DATEDIFF(day, di.Fecha_Venc_Interes, @Corte)      AS days_since_due,
    DATEDIFF(day, di.Fecha_Ingreso, @Corte)           AS days_since_emission
FROM dbo.Datos_ingreso di WITH (NOLOCK)
WHERE di.Fecha_Ingreso >= '20130105'
  AND di.Fecha_Ingreso < '20180330'
  AND di.condonado = 1
  AND di.Fecha_Pago IS NULL
  AND di.Estado_Ingreso IS NULL
  AND di.convenio IS NULL
  AND di.Fecha_Venc_Interes < @Corte
  -- Filter by cadastral key or client id:
  -- AND di.ClaveCatastral = '17-0142'
  -- AND di.CodCliente_Ingreso = '1002345678'
ORDER BY
    di.Fecha_Ingreso DESC,
    di.Cod_Ingreso DESC;

/* ----------------------------------------------------------------------------
   4. YEARLY BREAKDOWN (2013 - 2018 HISTORICAL KPI EVOLUTION)
---------------------------------------------------------------------------- */
SELECT
    YEAR(di.Fecha_Ingreso)                            AS [year],
    COUNT(DISTINCT di.CodCliente_Ingreso)             AS total_clients,
    COUNT(DISTINCT di.ClaveCatastral)                 AS total_cadastral_keys,
    COUNT(di.Cod_Ingreso)                             AS total_overdue_bills,
    SUM(COALESCE(di.Valor_Titulo, 0))                 AS total_epaa_value,
    SUM(COALESCE(di.ValorTerceros, 0))                AS total_third_party_value,
    SUM(COALESCE(di.interes_mejoras, 0))              AS total_old_improvements_interest,
    SUM(COALESCE(di.Recargo, 0))                      AS total_surcharge,
    SUM(COALESCE(di.Recargo_old, 0))                  AS total_old_surcharge,
    SUM(
        COALESCE(di.Valor_Titulo, 0) +
        COALESCE(di.interes_mejoras, 0) +
        COALESCE(di.Recargo, 0)
    )                                                 AS total_debt_amount,
    MIN(di.Fecha_Ingreso)                             AS oldest_emission_date,
    MAX(di.Fecha_Ingreso)                             AS newest_emission_date
FROM dbo.Datos_ingreso di WITH (NOLOCK)
WHERE di.Fecha_Ingreso >= '20130105'
  AND di.Fecha_Ingreso < '20180330'
  AND di.condonado = 1
  AND di.Fecha_Pago IS NULL
  AND di.Estado_Ingreso IS NULL
  AND di.convenio IS NULL
  AND di.Fecha_Venc_Interes < @Corte
GROUP BY
    YEAR(di.Fecha_Ingreso)
ORDER BY
    YEAR(di.Fecha_Ingreso) ASC;

/* ----------------------------------------------------------------------------
   5. AGING / DELINQUENCY BUCKETS (RISK STRATIFICATION BY MONTHS OWED)
---------------------------------------------------------------------------- */
SELECT
    CASE
        WHEN base.months_past_due = 1              THEN 1
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN 2
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN 3
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN 4
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN 5
        ELSE 6
    END                                                                  AS bucket_order,
    CASE
        WHEN base.months_past_due = 1              THEN '1_MONTH'
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN '2_TO_3_MONTHS'
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN '4_TO_6_MONTHS'
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN '7_TO_12_MONTHS'
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN '13_TO_24_MONTHS'
        ELSE '25_PLUS_MONTHS'
    END                                                                  AS bucket_code,
    CASE
        WHEN base.months_past_due = 1              THEN '1 month'
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN '2-3 months'
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN '4-6 months'
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN '7-12 months'
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN '13-24 months'
        ELSE '25+ months'
    END                                                                  AS bucket_label,
    COUNT(*)                                                             AS accounts_count,
    COUNT(DISTINCT base.CodCliente_Ingreso)                              AS clients_count,
    SUM(base.months_past_due)                                            AS total_overdue_bills,
    SUM(base.total_epaa_value)                                           AS total_epaa_value,
    SUM(base.total_third_party_value)                                    AS total_third_party_value,
    SUM(base.total_old_improvements_interest)                            AS total_old_improvements_interest,
    SUM(base.total_surcharge)                                            AS total_surcharge,
    SUM(base.total_debt_amount)                                          AS total_debt_amount,
    CAST(AVG(CAST(base.total_debt_amount AS DECIMAL(18, 2))) AS DECIMAL(18, 2)) AS average_debt_per_account
FROM (
    SELECT
        di.ClaveCatastral,
        di.CodCliente_Ingreso,
        COUNT(di.Cod_Ingreso)                             AS months_past_due,
        SUM(COALESCE(di.Valor_Titulo, 0))                 AS total_epaa_value,
        SUM(COALESCE(di.ValorTerceros, 0))                AS total_third_party_value,
        SUM(COALESCE(di.interes_mejoras, 0))              AS total_old_improvements_interest,
        SUM(COALESCE(di.Recargo, 0))                      AS total_surcharge,
        SUM(
            COALESCE(di.Valor_Titulo, 0) +
            COALESCE(di.interes_mejoras, 0) +
            COALESCE(di.Recargo, 0)
        )                                                 AS total_debt_amount
    FROM dbo.Datos_ingreso di WITH (NOLOCK)
    WHERE di.Fecha_Ingreso >= '20130105'
      AND di.Fecha_Ingreso < '20180330'
      AND di.condonado = 1
      AND di.Fecha_Pago IS NULL
      AND di.Estado_Ingreso IS NULL
      AND di.convenio IS NULL
      AND di.Fecha_Venc_Interes < @Corte
    GROUP BY
        di.ClaveCatastral,
        di.CodCliente_Ingreso
) AS base
GROUP BY
    CASE
        WHEN base.months_past_due = 1              THEN 1
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN 2
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN 3
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN 4
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN 5
        ELSE 6
    END,
    CASE
        WHEN base.months_past_due = 1              THEN '1_MONTH'
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN '2_TO_3_MONTHS'
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN '4_TO_6_MONTHS'
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN '7_TO_12_MONTHS'
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN '13_TO_24_MONTHS'
        ELSE '25_PLUS_MONTHS'
    END,
    CASE
        WHEN base.months_past_due = 1              THEN '1 month'
        WHEN base.months_past_due BETWEEN 2 AND 3  THEN '2-3 months'
        WHEN base.months_past_due BETWEEN 4 AND 6  THEN '4-6 months'
        WHEN base.months_past_due BETWEEN 7 AND 12 THEN '7-12 months'
        WHEN base.months_past_due BETWEEN 13 AND 24 THEN '13-24 months'
        ELSE '25+ months'
    END
ORDER BY
    bucket_order ASC;

/* ----------------------------------------------------------------------------
   OPTIONAL RECOMMENDED INDEX (SQL Server 2000 & 2022)
   Run manually during a maintenance window if needed for performance.
---------------------------------------------------------------------------- */
/*
-- SQL Server 2000 compatible:
IF NOT EXISTS (
    SELECT 1
    FROM dbo.sysindexes
    WHERE id = OBJECT_ID('dbo.Datos_ingreso')
      AND name = 'IX_Datos_ingreso_Condonado_FechaIngreso'
)
CREATE NONCLUSTERED INDEX IX_Datos_ingreso_Condonado_FechaIngreso
ON dbo.Datos_ingreso (condonado, Fecha_Ingreso, ClaveCatastral, CodCliente_Ingreso);

-- SQL Server 2022 filtered covering index:
IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.Datos_ingreso')
      AND name = 'IX_Datos_ingreso_Condonado_Unpaid_SS2022'
)
CREATE NONCLUSTERED INDEX IX_Datos_ingreso_Condonado_Unpaid_SS2022
ON dbo.Datos_ingreso (Fecha_Ingreso, ClaveCatastral, CodCliente_Ingreso)
INCLUDE (
    Cod_Ingreso,
    Cod_Titulo_Datos,
    nombre,
    Direccion,
    User_Ingreso,
    Fecha_Venc_Interes,
    Valor_Titulo,
    ValorTerceros,
    interes_mejoras,
    Recargo,
    Recargo_old
)
WHERE condonado = 1
  AND Fecha_Pago IS NULL
  AND Estado_Ingreso IS NULL
  AND convenio IS NULL;
*/
