import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ITankConnectionDetailRepository } from '../../../../domain/contracts/tank-connection-detail.repository.interface';
import { TankConnectionDetailModel } from '../../../../domain/schemas/model/tank-connection-detail.model';
import { TankAnalyticsFilter } from '../../../../domain/value-objects/tank-analytics-filter.vo';
import { TankConnectionDetailSqlAdapter } from '../../../adapters/tank-connection-detail-sql.adapter';
import { TankConnectionDetailSqlRow } from '../../../interfaces/sql/tank-connection-detail.sql.interface';
import { TankAnalyticsSQLServer2000Queries } from '../queries/tank-analytics-sqlserver2000.queries';

@Injectable()
export class TankConnectionDetailSQLServer2000Persistence implements ITankConnectionDetailRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findConnectionsDetail(
    filter: TankAnalyticsFilter,
  ): Promise<TankConnectionDetailModel[]> {
    const query =
      TankAnalyticsSQLServer2000Queries.buildConnectionsDetailQuery(filter);
    const rows =
      await this.databaseService.query<TankConnectionDetailSqlRow>(query);

    return TankConnectionDetailSqlAdapter.toModelList(rows);
  }
}
