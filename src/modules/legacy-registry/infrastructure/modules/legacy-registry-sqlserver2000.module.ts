import { Module } from '@nestjs/common';
import { DatabasePersistenceModule } from '../../../../shared/connections/database/database-persistence.module';
import { CreateLegacyCitizenUseCase } from '../../application/usecases/citizens/create-legacy-citizen.use-case';
import { DeleteLegacyCitizenUseCase } from '../../application/usecases/citizens/delete-legacy-citizen.use-case';
import { FindAllLegacyCitizensUseCase } from '../../application/usecases/citizens/find-all-legacy-citizens.use-case';
import { FindLegacyCitizenByIdUseCase } from '../../application/usecases/citizens/find-legacy-citizen-by-id.use-case';
import { UpdateLegacyCitizenUseCase } from '../../application/usecases/citizens/update-legacy-citizen.use-case';
import { UpsertLegacyCitizenUseCase } from '../../application/usecases/citizens/upsert-legacy-citizen.use-case';
import { CreateLegacyConnectionUseCase } from '../../application/usecases/connections/create-legacy-connection.use-case';
import { DeleteLegacyConnectionUseCase } from '../../application/usecases/connections/delete-legacy-connection.use-case';
import { FindAllLegacyConnectionsUseCase } from '../../application/usecases/connections/find-all-legacy-connections.use-case';
import { FindLegacyConnectionByKeyUseCase } from '../../application/usecases/connections/find-legacy-connection-by-key.use-case';
import { FindLegacyConnectionsByCitizenUseCase } from '../../application/usecases/connections/find-legacy-connections-by-citizen.use-case';
import { UpdateLegacyConnectionUseCase } from '../../application/usecases/connections/update-legacy-connection.use-case';
import { UpsertLegacyConnectionUseCase } from '../../application/usecases/connections/upsert-legacy-connection.use-case';
import { CreateLegacyIncomeDataUseCase } from '../../application/usecases/income-data/create-legacy-income-data.use-case';
import { DeleteLegacyIncomeDataUseCase } from '../../application/usecases/income-data/delete-legacy-income-data.use-case';
import { FindAllLegacyIncomeDataUseCase } from '../../application/usecases/income-data/find-all-legacy-income-data.use-case';
import { FindLegacyIncomeDataByClientUseCase } from '../../application/usecases/income-data/find-legacy-income-data-by-client.use-case';
import { FindLegacyIncomeDataByIdUseCase } from '../../application/usecases/income-data/find-legacy-income-data-by-id.use-case';
import { UpdateLegacyIncomeDataUseCase } from '../../application/usecases/income-data/update-legacy-income-data.use-case';
import { UpsertLegacyIncomeDataUseCase } from '../../application/usecases/income-data/upsert-legacy-income-data.use-case';
import { LEGACY_CITIZEN_REPOSITORY } from '../../domain/contracts/legacy-citizen.repository.interface';
import { LEGACY_CONNECTION_REPOSITORY } from '../../domain/contracts/legacy-connection.repository.interface';
import { LEGACY_INCOME_DATA_REPOSITORY } from '../../domain/contracts/legacy-income-data.repository.interface';
import { LegacyTableSchemaGuard } from '../adapters/legacy-table-schema.guard';
import { LegacyCitizenController } from '../controllers/legacy-citizen.controller';
import { LegacyConnectionController } from '../controllers/legacy-connection.controller';
import { LegacyIncomeDataController } from '../controllers/legacy-income-data.controller';
import { LegacyCitizenSQLServer2000Persistence } from '../repositories/sqlserver/persistence/legacy-citizen-sqlserver2000.persistence';
import { LegacyConnectionSQLServer2000Persistence } from '../repositories/sqlserver/persistence/legacy-connection-sqlserver2000.persistence';
import { LegacyIncomeDataSQLServer2000Persistence } from '../repositories/sqlserver/persistence/legacy-income-data-sqlserver2000.persistence';

const USE_CASES = [
  FindAllLegacyCitizensUseCase,
  FindLegacyCitizenByIdUseCase,
  CreateLegacyCitizenUseCase,
  UpdateLegacyCitizenUseCase,
  DeleteLegacyCitizenUseCase,
  UpsertLegacyCitizenUseCase,
  FindAllLegacyConnectionsUseCase,
  FindLegacyConnectionByKeyUseCase,
  FindLegacyConnectionsByCitizenUseCase,
  CreateLegacyConnectionUseCase,
  UpdateLegacyConnectionUseCase,
  DeleteLegacyConnectionUseCase,
  UpsertLegacyConnectionUseCase,
  FindAllLegacyIncomeDataUseCase,
  FindLegacyIncomeDataByIdUseCase,
  FindLegacyIncomeDataByClientUseCase,
  CreateLegacyIncomeDataUseCase,
  UpdateLegacyIncomeDataUseCase,
  DeleteLegacyIncomeDataUseCase,
  UpsertLegacyIncomeDataUseCase,
];

@Module({
  imports: [DatabasePersistenceModule],
  controllers: [
    LegacyCitizenController,
    LegacyConnectionController,
    LegacyIncomeDataController,
  ],
  providers: [
    ...USE_CASES,
    LegacyTableSchemaGuard,
    {
      provide: LEGACY_CITIZEN_REPOSITORY,
      useClass: LegacyCitizenSQLServer2000Persistence,
    },
    {
      provide: LEGACY_CONNECTION_REPOSITORY,
      useClass: LegacyConnectionSQLServer2000Persistence,
    },
    {
      provide: LEGACY_INCOME_DATA_REPOSITORY,
      useClass: LegacyIncomeDataSQLServer2000Persistence,
    },
  ],
  exports: [
    ...USE_CASES,
    LEGACY_CITIZEN_REPOSITORY,
    LEGACY_CONNECTION_REPOSITORY,
    LEGACY_INCOME_DATA_REPOSITORY,
  ],
})
export class LegacyRegistrySQLServer2000Module {}
