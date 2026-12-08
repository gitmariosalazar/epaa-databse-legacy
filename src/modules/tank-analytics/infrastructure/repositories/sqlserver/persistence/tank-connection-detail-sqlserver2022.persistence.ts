import { Injectable } from '@nestjs/common';
import { DatabaseAbstract } from '../../../../../../shared/connections/database/abstract/abstract.database';
import { ITankConnectionDetailRepository } from '../../../../domain/contracts/tank-connection-detail.repository.interface';
import { TankConnectionDetailModel } from '../../../../domain/schemas/model/tank-connection-detail.model';
import { TankAnalyticsFilter } from '../../../../domain/value-objects/tank-analytics-filter.vo';
import { TankConnectionDetailSqlAdapter } from '../../../adapters/tank-connection-detail-sql.adapter';
import { TankConnectionDetailSqlRow } from '../../../interfaces/sql/tank-connection-detail.sql.interface';
import { TankAnalyticsSQLServer2022Queries } from '../queries/tank-analytics-sqlserver2022.queries';

@Injectable()
export class TankConnectionDetailSQLServer2022Persistence implements ITankConnectionDetailRepository {
  constructor(private readonly databaseService: DatabaseAbstract) {}

  public async findConnectionsDetail(
    filter: TankAnalyticsFilter,
  ): Promise<TankConnectionDetailModel[]> {
    const { sql, params } =
      TankAnalyticsSQLServer2022Queries.buildConnectionsDetailQuery(filter);
    const rows = await this.databaseService.query<TankConnectionDetailSqlRow>(
      sql,
      [...params],
    );

    return TankConnectionDetailSqlAdapter.toModelList(rows);
  }
}
