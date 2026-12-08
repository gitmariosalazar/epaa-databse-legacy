import { Module } from '@nestjs/common';
import { DatabasePersistenceModule } from '../../../../shared/connections/database/database-persistence.module';
import { GetTankConnectionsDetailUseCase } from '../../application/usecases/get-tank-connections-detail.use-case';
import { GetTankMonthlySummaryUseCase } from '../../application/usecases/get-tank-monthly-summary.use-case';
import { TANK_CONNECTION_DETAIL_REPOSITORY } from '../../domain/contracts/tank-connection-detail.repository.interface';
import { TANK_MONTHLY_SUMMARY_REPOSITORY } from '../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankAnalyticsController } from '../controllers/tank-analytics.controller';
import { TankConnectionDetailSQLServer2022Persistence } from '../repositories/sqlserver/persistence/tank-connection-detail-sqlserver2022.persistence';
import { TankMonthlySummarySQLServer2022Persistence } from '../repositories/sqlserver/persistence/tank-monthly-summary-sqlserver2022.persistence';

@Module({
  imports: [DatabasePersistenceModule],
  controllers: [TankAnalyticsController],
  providers: [
    GetTankMonthlySummaryUseCase,
    GetTankConnectionsDetailUseCase,
    {
      provide: TANK_MONTHLY_SUMMARY_REPOSITORY,
      useClass: TankMonthlySummarySQLServer2022Persistence,
    },
    {
      provide: TANK_CONNECTION_DETAIL_REPOSITORY,
      useClass: TankConnectionDetailSQLServer2022Persistence,
    },
  ],
  exports: [
    GetTankMonthlySummaryUseCase,
    GetTankConnectionsDetailUseCase,
    TANK_MONTHLY_SUMMARY_REPOSITORY,
    TANK_CONNECTION_DETAIL_REPOSITORY,
  ],
})
export class TankAnalyticsSQLServer2022Module {}
