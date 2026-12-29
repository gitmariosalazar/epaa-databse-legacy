import { Module } from '@nestjs/common';
import { DatabasePersistenceModule } from '../../../../shared/connections/database/database-persistence.module';
import { GetTankConnectionsDetailUseCase } from '../../application/usecases/get-tank-connections-detail.use-case';
import { GetTankMonthlySummaryUseCase } from '../../application/usecases/get-tank-monthly-summary.use-case';
import { TANK_CONNECTION_DETAIL_REPOSITORY } from '../../domain/contracts/tank-connection-detail.repository.interface';
import { TANK_MONTHLY_SUMMARY_REPOSITORY } from '../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankAnalyticsController } from '../controllers/tank-analytics.controller';
import { TankConnectionDetailSQLServer2000Persistence } from '../repositories/sqlserver/persistence/tank-connection-detail-sqlserver2000.persistence';
import { TankMonthlySummarySQLServer2000Persistence } from '../repositories/sqlserver/persistence/tank-monthly-summary-sqlserver2000.persistence';

@Module({
  imports: [DatabasePersistenceModule],
  controllers: [TankAnalyticsController],
  providers: [
    GetTankMonthlySummaryUseCase,
    GetTankConnectionsDetailUseCase,
    {
      provide: TANK_MONTHLY_SUMMARY_REPOSITORY,
      useClass: TankMonthlySummarySQLServer2000Persistence,
    },
    {
      provide: TANK_CONNECTION_DETAIL_REPOSITORY,
      useClass: TankConnectionDetailSQLServer2000Persistence,
    },
  ],
  exports: [
    GetTankMonthlySummaryUseCase,
    GetTankConnectionsDetailUseCase,
    TANK_MONTHLY_SUMMARY_REPOSITORY,
    TANK_CONNECTION_DETAIL_REPOSITORY,
  ],
})
export class TankAnalyticsSQLServer2000Module {}
