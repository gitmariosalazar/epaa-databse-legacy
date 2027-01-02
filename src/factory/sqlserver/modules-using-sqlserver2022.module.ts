import { Module } from '@nestjs/common';
import { ReadingSQLServer2022Module } from '../../modules/readings/infrastructure/modules/reading-sqlserver2022.module';
import { LegacyAnalyticsSQLServer2022Module } from '../../modules/analytics/infrastructure/modules/legacy-analytics-sqlserver2022.module';
import { TrashRateReportSQLServer2022Module } from '../../modules/trash/infrastructure/modules/sqlserver/trash-rate-report.sqlserver2022.module';
import { AccountingModuleUsingSQLServer2022 } from '../../modules/accounting/infrastructure/modules/sqlserver/accounting.sqlserver2022.module';
import { MigrationSQLServer2022Module } from '../../modules/migration/infrastructure/modules/migration.sqlserver2022.module';
import { TankAnalyticsSQLServer2022Module } from '../../modules/tank-analytics/infrastructure/modules/tank-analytics-sqlserver2022.module';
import { LegacyRegistrySQLServer2022Module } from '../../modules/legacy-registry/infrastructure/modules/legacy-registry-sqlserver2022.module';
import { CondonedDebtSQLServer2022Module } from '../../modules/condoned-debt/infrastructure/modules/condoned-debt-sqlserver2022.module';

@Module({
  imports: [
    ReadingSQLServer2022Module,
    LegacyAnalyticsSQLServer2022Module,
    TankAnalyticsSQLServer2022Module,
    TrashRateReportSQLServer2022Module,
    AccountingModuleUsingSQLServer2022,
    MigrationSQLServer2022Module,
    LegacyRegistrySQLServer2022Module,
    CondonedDebtSQLServer2022Module,
  ],
})
export class AppLegacyModulesUsingSQLServer2022 {}
