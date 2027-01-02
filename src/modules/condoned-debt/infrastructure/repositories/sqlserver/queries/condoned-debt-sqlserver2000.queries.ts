import { CondonedDebtAccountLookupFilter } from '../../../../domain/value-objects/condoned-debt-account-lookup-filter.vo';
import {
  CondonedDebtAccountSortBy,
  CondonedDebtAccountsFilter,
  CondonedDebtSortOrder,
} from '../../../../domain/value-objects/condoned-debt-accounts-filter.vo';
import { CondonedDebtFilter } from '../../../../domain/value-objects/condoned-debt-filter.vo';

function escapeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

function escapeSqlLikePrefix(value: string): string {
  return escapeSqlLiteral(value)
    .replace(/\[/g, '[[]')
    .replace(/%/g, '[%]')
    .replace(/_/g, '[_]');
}

export class CondonedDebtSQLServer2000Queries {
  private static buildWhereClause(filter: CondonedDebtFilter): string {
    const conditions: string[] = [
      `di.Fecha_Ingreso >= '${escapeSqlLiteral(filter.startDateCompact)}'`,
      `di.Fecha_Ingreso < '${escapeSqlLiteral(filter.endDateCompact)}'`,
      `di.condonado = 1`,
      `di.Fecha_Pago IS NULL`,
      `di.Estado_Ingreso IS NULL`,
      `di.convenio IS NULL`,
      `di.Fecha_Venc_Interes < @Corte`,
    ];

    if (filter.cadastralKey !== null) {
      conditions.push(
        `di.ClaveCatastral = '${escapeSqlLiteral(filter.cadastralKey)}'`,
      );
    }

    if (filter.clientId !== null) {
      conditions.push(
        `di.CodCliente_Ingreso = '${escapeSqlLiteral(filter.clientId)}'`,
      );
    }

    if (filter.search !== null) {
      const prefix = escapeSqlLikePrefix(filter.search);
      conditions.push(
        `(di.ClaveCatastral LIKE '${prefix}%' OR di.CodCliente_Ingreso LIKE '${prefix}%')`,
      );
    }

    return conditions.join('\n          AND ');
  }

  private static buildHavingClause(filter: CondonedDebtFilter): string {
    const clauses: string[] = [];

    if (filter.minMonths !== null) {
      clauses.push(`COUNT(di.Cod_Ingreso) >= ${Math.trunc(filter.minMonths)}`);
    }

    if (filter.maxMonths !== null) {
      clauses.push(`COUNT(di.Cod_Ingreso) <= ${Math.trunc(filter.maxMonths)}`);
    }

    return clauses.length > 0 ? `HAVING ${clauses.join(' AND ')}` : '';
  }

  private static buildOrderByClause(
    sortBy: CondonedDebtAccountSortBy,
    sortOrder: CondonedDebtSortOrder,
  ): string {
    switch (sortBy) {
      case 'totalDebtAmount':
        return `SUM(COALESCE(di.Valor_Titulo, 0) + COALESCE(di.interes_mejoras, 0) + COALESCE(di.Recargo, 0)) ${sortOrder}, di.CodCliente_Ingreso ASC, di.ClaveCatastral ASC`;
      case 'oldestEmissionDate':
        return `MIN(di.Fecha_Ingreso) ${sortOrder}, di.CodCliente_Ingreso ASC, di.ClaveCatastral ASC`;
      case 'cadastralKey':
        return `di.ClaveCatastral ${sortOrder}, di.CodCliente_Ingreso ASC`;
      case 'clientId':
        return `di.CodCliente_Ingreso ${sortOrder}, di.ClaveCatastral ASC`;
      case 'monthsPastDue':
      default:
        return `COUNT(di.Cod_Ingreso) ${sortOrder}, di.CodCliente_Ingreso ASC, di.ClaveCatastral ASC`;
    }
  }

  public static buildKpiSummaryQuery(filter: CondonedDebtFilter): string {
    const whereClause = this.buildWhereClause(filter);
    const havingClause = this.buildHavingClause(filter);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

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
          WHERE ${whereClause}
          GROUP BY
              di.ClaveCatastral,
              di.CodCliente_Ingreso
          ${havingClause}
      ) AS base;
    `;
  }

  public static buildAccountsCountQuery(
    filter: CondonedDebtAccountsFilter,
  ): string {
    const whereClause = this.buildWhereClause(filter.baseFilter);
    const havingClause = this.buildHavingClause(filter.baseFilter);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Corte DATETIME;
      SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

      SELECT COUNT(*) AS total
      FROM (
          SELECT
              di.ClaveCatastral,
              di.CodCliente_Ingreso
          FROM dbo.Datos_ingreso di WITH (NOLOCK)
          WHERE ${whereClause}
          GROUP BY
              di.ClaveCatastral,
              di.CodCliente_Ingreso
          ${havingClause}
      ) AS grouped_accounts;
    `;
  }

  public static buildAccountsListQuery(
    filter: CondonedDebtAccountsFilter,
  ): string {
    const whereClause = this.buildWhereClause(filter.baseFilter);
    const havingClause = this.buildHavingClause(filter.baseFilter);
    const orderByClause = this.buildOrderByClause(
      filter.sortBy,
      filter.sortOrder,
    );
    const topN = Math.trunc(filter.offset + filter.limit);
    const offset = Math.trunc(filter.offset);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Corte DATETIME;
      SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

      IF OBJECT_ID('tempdb..#tmp_condoned_accounts') IS NOT NULL
        DROP TABLE #tmp_condoned_accounts;

      SELECT TOP ${topN}
          IDENTITY(INT, 1, 1)                               AS rn,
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
      INTO #tmp_condoned_accounts
      FROM dbo.Datos_ingreso di WITH (NOLOCK)
      WHERE ${whereClause}
      GROUP BY
          di.ClaveCatastral,
          di.CodCliente_Ingreso
      ${havingClause}
      ORDER BY ${orderByClause};

      SELECT
          cadastral_key,
          client_id,
          name,
          months_past_due,
          total_epaa_value,
          total_third_party_value,
          total_old_improvements_interest,
          total_surcharge,
          total_old_surcharge,
          total_debt_amount,
          emision_date_more_old,
          emision_date_more_recent,
          due_date_more_old,
          due_date_more_recent,
          days_since_due,
          days_since_emission
      FROM #tmp_condoned_accounts
      WHERE rn > ${offset}
      ORDER BY rn ASC;

      DROP TABLE #tmp_condoned_accounts;
    `;
  }

  public static buildAccountInvoicesQuery(
    filter: CondonedDebtAccountLookupFilter,
  ): string {
    const whereClause = this.buildWhereClause(filter.baseFilter);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Corte DATETIME;
      SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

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
      WHERE ${whereClause}
      ORDER BY
          di.Fecha_Ingreso DESC,
          di.Cod_Ingreso DESC;
    `;
  }

  public static buildYearlyBreakdownQuery(filter: CondonedDebtFilter): string {
    const whereClause = this.buildWhereClause(filter);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Corte DATETIME;
      SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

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
      WHERE ${whereClause}
      GROUP BY
          YEAR(di.Fecha_Ingreso)
      ORDER BY
          YEAR(di.Fecha_Ingreso) ASC;
    `;
  }

  public static buildAgingBucketsQuery(filter: CondonedDebtFilter): string {
    const whereClause = this.buildWhereClause(filter);
    const havingClause = this.buildHavingClause(filter);

    return /*sql*/ `
      SET NOCOUNT ON;
      SET ANSI_WARNINGS OFF;

      DECLARE @Corte DATETIME;
      SET @Corte = DATEADD(dd, DATEDIFF(dd, 0, GETDATE()) + 1, 0);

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
          WHERE ${whereClause}
          GROUP BY
              di.ClaveCatastral,
              di.CodCliente_Ingreso
          ${havingClause}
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
    `;
  }
}
