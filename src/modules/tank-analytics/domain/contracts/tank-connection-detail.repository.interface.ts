import { TankConnectionDetailModel } from '../schemas/model/tank-connection-detail.model';
import { TankAnalyticsFilter } from '../value-objects/tank-analytics-filter.vo';

export const TANK_CONNECTION_DETAIL_REPOSITORY = Symbol(
  'TANK_CONNECTION_DETAIL_REPOSITORY',
);

export interface ITankConnectionDetailRepository {
  findConnectionsDetail(
    filter: TankAnalyticsFilter,
  ): Promise<TankConnectionDetailModel[]>;
}
