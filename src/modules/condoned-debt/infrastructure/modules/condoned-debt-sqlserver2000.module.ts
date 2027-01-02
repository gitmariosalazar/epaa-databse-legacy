import { Module } from '@nestjs/common';
import { DatabasePersistenceModule } from '../../../../shared/connections/database/database-persistence.module';
import { GetCondonedDebtAccountInvoicesUseCase } from '../../application/usecases/get-condoned-debt-account-invoices.use-case';
import { GetCondonedDebtAccountsUseCase } from '../../application/usecases/get-condoned-debt-accounts.use-case';
import { GetCondonedDebtAgingBucketsUseCase } from '../../application/usecases/get-condoned-debt-aging-buckets.use-case';
import { GetCondonedDebtKpiSummaryUseCase } from '../../application/usecases/get-condoned-debt-kpi-summary.use-case';
import { GetCondonedDebtYearlyBreakdownUseCase } from '../../application/usecases/get-condoned-debt-yearly-breakdown.use-case';
import { CONDONED_DEBT_ACCOUNT_REPOSITORY } from '../../domain/contracts/condoned-debt-account.repository.interface';
import { CONDONED_DEBT_BREAKDOWN_REPOSITORY } from '../../domain/contracts/condoned-debt-breakdown.repository.interface';
import { CONDONED_DEBT_INVOICE_REPOSITORY } from '../../domain/contracts/condoned-debt-invoice.repository.interface';
import { CONDONED_DEBT_KPI_REPOSITORY } from '../../domain/contracts/condoned-debt-kpi.repository.interface';
import { CondonedDebtController } from '../controllers/condoned-debt.controller';
import { CondonedDebtAccountSQLServer2000Persistence } from '../repositories/sqlserver/persistence/condoned-debt-account-sqlserver2000.persistence';
import { CondonedDebtBreakdownSQLServer2000Persistence } from '../repositories/sqlserver/persistence/condoned-debt-breakdown-sqlserver2000.persistence';
import { CondonedDebtInvoiceSQLServer2000Persistence } from '../repositories/sqlserver/persistence/condoned-debt-invoice-sqlserver2000.persistence';
import { CondonedDebtKpiSQLServer2000Persistence } from '../repositories/sqlserver/persistence/condoned-debt-kpi-sqlserver2000.persistence';

@Module({
  imports: [DatabasePersistenceModule],
  controllers: [CondonedDebtController],
  providers: [
    GetCondonedDebtKpiSummaryUseCase,
    GetCondonedDebtAccountsUseCase,
    GetCondonedDebtAccountInvoicesUseCase,
    GetCondonedDebtYearlyBreakdownUseCase,
    GetCondonedDebtAgingBucketsUseCase,
    {
      provide: CONDONED_DEBT_KPI_REPOSITORY,
      useClass: CondonedDebtKpiSQLServer2000Persistence,
    },
    {
      provide: CONDONED_DEBT_ACCOUNT_REPOSITORY,
      useClass: CondonedDebtAccountSQLServer2000Persistence,
    },
    {
      provide: CONDONED_DEBT_INVOICE_REPOSITORY,
      useClass: CondonedDebtInvoiceSQLServer2000Persistence,
    },
    {
      provide: CONDONED_DEBT_BREAKDOWN_REPOSITORY,
      useClass: CondonedDebtBreakdownSQLServer2000Persistence,
    },
  ],
  exports: [
    GetCondonedDebtKpiSummaryUseCase,
    GetCondonedDebtAccountsUseCase,
    GetCondonedDebtAccountInvoicesUseCase,
    GetCondonedDebtYearlyBreakdownUseCase,
    GetCondonedDebtAgingBucketsUseCase,
    CONDONED_DEBT_KPI_REPOSITORY,
    CONDONED_DEBT_ACCOUNT_REPOSITORY,
    CONDONED_DEBT_INVOICE_REPOSITORY,
    CONDONED_DEBT_BREAKDOWN_REPOSITORY,
  ],
})
export class CondonedDebtSQLServer2000Module {}
