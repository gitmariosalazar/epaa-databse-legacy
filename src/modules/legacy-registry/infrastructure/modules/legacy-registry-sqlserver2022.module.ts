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
import { LEGACY_CITIZEN_REPOSITORY } from '../../domain/contracts/legacy-citizen.repository.interface';
import { LEGACY_CONNECTION_REPOSITORY } from '../../domain/contracts/legacy-connection.repository.interface';
import { LegacyTableSchemaGuard } from '../adapters/legacy-table-schema.guard';
import { LegacyCitizenController } from '../controllers/legacy-citizen.controller';
import { LegacyConnectionController } from '../controllers/legacy-connection.controller';
import { LegacyCitizenSQLServer2022Persistence } from '../repositories/sqlserver/persistence/legacy-citizen-sqlserver2022.persistence';
import { LegacyConnectionSQLServer2022Persistence } from '../repositories/sqlserver/persistence/legacy-connection-sqlserver2022.persistence';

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
];

@Module({
  imports: [DatabasePersistenceModule],
  controllers: [LegacyCitizenController, LegacyConnectionController],
  providers: [
    ...USE_CASES,
    LegacyTableSchemaGuard,
    {
      provide: LEGACY_CITIZEN_REPOSITORY,
      useClass: LegacyCitizenSQLServer2022Persistence,
    },
    {
      provide: LEGACY_CONNECTION_REPOSITORY,
      useClass: LegacyConnectionSQLServer2022Persistence,
    },
  ],
  exports: [
    ...USE_CASES,
    LEGACY_CITIZEN_REPOSITORY,
    LEGACY_CONNECTION_REPOSITORY,
  ],
})
export class LegacyRegistrySQLServer2022Module {}
