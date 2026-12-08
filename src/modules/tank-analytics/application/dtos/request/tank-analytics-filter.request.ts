export interface TankAnalyticsFilterRequest {
  readonly year?: number | string;
  readonly anio?: number | string;
  readonly tankCode?: string;
  readonly codigoTanque?: string;
  readonly excludeDecember?: boolean | string;
}
