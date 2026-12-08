import { Test, TestingModule } from '@nestjs/testing';
import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import {
  ITankConnectionDetailRepository,
  TANK_CONNECTION_DETAIL_REPOSITORY,
} from '../../domain/contracts/tank-connection-detail.repository.interface';
import {
  ITankMonthlySummaryRepository,
  TANK_MONTHLY_SUMMARY_REPOSITORY,
} from '../../domain/contracts/tank-monthly-summary.repository.interface';
import { TankConnectionDetailModel } from '../../domain/schemas/model/tank-connection-detail.model';
import { TankMonthlySummaryModel } from '../../domain/schemas/model/tank-monthly-summary.model';
import { TankAnalyticsFilter } from '../../domain/value-objects/tank-analytics-filter.vo';
import { TankConnectionDetailSqlAdapter } from '../../infrastructure/adapters/tank-connection-detail-sql.adapter';
import { TankMonthlySummarySqlAdapter } from '../../infrastructure/adapters/tank-monthly-summary-sql.adapter';
import { TankAnalyticsController } from '../../infrastructure/controllers/tank-analytics.controller';
import { TankConnectionDetailSqlRow } from '../../infrastructure/interfaces/sql/tank-connection-detail.sql.interface';
import { TankMonthlySummarySqlRow } from '../../infrastructure/interfaces/sql/tank-monthly-summary.sql.interface';
import { TankAnalyticsSQLServer2000Queries } from '../../infrastructure/repositories/sqlserver/queries/tank-analytics-sqlserver2000.queries';
import { TankAnalyticsSQLServer2022Queries } from '../../infrastructure/repositories/sqlserver/queries/tank-analytics-sqlserver2022.queries';
import { GetTankConnectionsDetailUseCase } from '../usecases/get-tank-connections-detail.use-case';
import { GetTankMonthlySummaryUseCase } from '../usecases/get-tank-monthly-summary.use-case';

describe('TankAnalytics Module (Clean Architecture & SOLID)', () => {
  let monthlySummaryUseCase: GetTankMonthlySummaryUseCase;
  let connectionsDetailUseCase: GetTankConnectionsDetailUseCase;
  let controller: TankAnalyticsController;

  const mockMonthlySummaryModel = new TankMonthlySummaryModel({
    consumptionMonth: 'ENERO',
    connectionsRead: 420,
    totalConsumptionM3: 8950,
    averageConsumptionM3: 21.31,
    maxConsumptionM3: 185,
    zeroConsumptionReadings: 14,
    totalBilledWater: 4520.5,
    totalBilledThirdParties: 310.25,
    surchargesGenerated: 45.1,
    totalBilledInterest: 12.8,
    totalBilledMonth: 4888.65,
    collectedAmountMonth: 4100.0,
    paidBills: 365,
    overduePendingBills: 55,
    overdueBalanceMonth: 788.65,
  });

  const mockConnectionDetailModel = new TankConnectionDetailModel({
    handle: 'H-001',
    sectorName: 'EL RANCHO',
    connectionId: '17-0142',
    ownerIdCard: '1002345678',
    ownerName: 'PEREZ JUAN',
    lastPreviousReading: 1200,
    lastCurrentReading: 1225,
    lastConsumptionM3: 25,
    lastNovelty: 'NORMAL',
    monthlyAverageM3: 20.5,
    deviationVsAverageM3: 4.5,
    accumulatedConsumptionM3: 225,
    monthsRead: 11,
    noveltiesCount: 1,
    overdueBillsCount: 2,
    oldestOverdueInvoiceDate: '2026-09-01T00:00:00.000Z',
    overdueWaterCapitalDebt: 32.4,
    overdueSurchargesAndInterestDebt: 3.6,
    totalOverdueDebt: 36.0,
  });

  const findMonthlySummaryMock = jest.fn<
    Promise<TankMonthlySummaryModel[]>,
    [TankAnalyticsFilter]
  >();
  const findConnectionsDetailMock = jest.fn<
    Promise<TankConnectionDetailModel[]>,
    [TankAnalyticsFilter]
  >();

  const mockMonthlySummaryRepo: ITankMonthlySummaryRepository = {
    findMonthlySummary: findMonthlySummaryMock,
  };

  const mockConnectionDetailRepo: ITankConnectionDetailRepository = {
    findConnectionsDetail: findConnectionsDetailMock,
  };

  beforeEach(async () => {
    findMonthlySummaryMock.mockReset();
    findConnectionsDetailMock.mockReset();
    findMonthlySummaryMock.mockResolvedValue([mockMonthlySummaryModel]);
    findConnectionsDetailMock.mockResolvedValue([mockConnectionDetailModel]);

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TankAnalyticsController],
      providers: [
        GetTankMonthlySummaryUseCase,
        GetTankConnectionsDetailUseCase,
        {
          provide: TANK_MONTHLY_SUMMARY_REPOSITORY,
          useValue: mockMonthlySummaryRepo,
        },
        {
          provide: TANK_CONNECTION_DETAIL_REPOSITORY,
          useValue: mockConnectionDetailRepo,
        },
      ],
    }).compile();

    monthlySummaryUseCase = moduleRef.get<GetTankMonthlySummaryUseCase>(
      GetTankMonthlySummaryUseCase,
    );
    connectionsDetailUseCase = moduleRef.get<GetTankConnectionsDetailUseCase>(
      GetTankConnectionsDetailUseCase,
    );
    controller = moduleRef.get<TankAnalyticsController>(
      TankAnalyticsController,
    );
  });

  describe('TankAnalyticsFilter Value Object', () => {
    it('should create a valid filter from numeric and string inputs', () => {
      const filter = TankAnalyticsFilter.create({
        year: '2026',
        tankCode: '  TQ-EL-RANCHO  ',
      });

      expect(filter.year).toBe(2026);
      expect(filter.tankCode).toBe('TQ-EL-RANCHO');
      expect(filter.excludeDecember).toBe(true);
    });

    it('should reject invalid or missing year', () => {
      expect(() =>
        TankAnalyticsFilter.create({ year: '', tankCode: 'TQ-01' }),
      ).toThrow(ValidationDomainException);

      expect(() =>
        TankAnalyticsFilter.create({ year: 1800, tankCode: 'TQ-01' }),
      ).toThrow(ValidationDomainException);
    });

    it('should reject empty or unsafe tankCode', () => {
      expect(() =>
        TankAnalyticsFilter.create({ year: 2026, tankCode: '   ' }),
      ).toThrow(ValidationDomainException);

      expect(() =>
        TankAnalyticsFilter.create({
          year: 2026,
          tankCode: "TQ-01'; DROP TABLE AP_LECTURAS;--",
        }),
      ).toThrow(ValidationDomainException);
    });
  });

  describe('Use Cases & TankAnalyticsController (MessagePattern + HTTP)', () => {
    it('should return monthly summary via HTTP query parameters supporting Spanish aliases', async () => {
      const result = await controller.getMonthlySummary(undefined, {
        anio: '2026',
        codigoTanque: 'TQ-01',
      });

      expect(findMonthlySummaryMock).toHaveBeenCalledTimes(1);
      const passedFilter = findMonthlySummaryMock.mock.calls[0][0];
      expect(passedFilter.year).toBe(2026);
      expect(passedFilter.tankCode).toBe('TQ-01');
      expect(result).toHaveLength(1);
      expect(result[0].consumptionMonth).toBe('ENERO');
      expect(result[0].totalBilledMonth).toBe(4888.65);
    });

    it('should return connections detail via Kafka MessagePattern payload', async () => {
      const result = await controller.getConnectionsDetail(
        {
          year: 2026,
          tankCode: 'TQ-01',
        },
        undefined,
      );

      expect(findConnectionsDetailMock).toHaveBeenCalledTimes(1);
      const passedFilter = findConnectionsDetailMock.mock.calls[0][0];
      expect(passedFilter.year).toBe(2026);
      expect(passedFilter.tankCode).toBe('TQ-01');
      expect(result).toHaveLength(1);
      expect(result[0].connectionId).toBe('17-0142');
      expect(result[0].totalOverdueDebt).toBe(36.0);
    });

    it('should allow include December when excludeDecember is false', async () => {
      await monthlySummaryUseCase.execute({
        year: 2025,
        tankCode: 'TQ-01',
        excludeDecember: 'false',
      });

      const passedFilter = findMonthlySummaryMock.mock.calls[0][0];
      expect(passedFilter.excludeDecember).toBe(false);
    });

    it('should throw ValidationDomainException on missing parameters via use case', async () => {
      await expect(connectionsDetailUseCase.execute({})).rejects.toThrow(
        ValidationDomainException,
      );
    });
  });

  describe('SQL Adapters', () => {
    it('should map monthly summary SQL row accurately', () => {
      const row: TankMonthlySummarySqlRow = {
        mes_consumo: ' FEBRERO ',
        acometidas_leidas: '150',
        consumo_total_m3: '3200',
        consumo_promedio_m3: '21.33',
        consumo_maximo_m3: 90,
        lecturas_consumo_cero: 5,
        total_facturado_agua: '1200.50',
        total_facturado_terceros: '100.00',
        recargos_generados: '20.00',
        total_facturado_intereses: '5.50',
        total_facturado_mes: '1326.00',
        monto_recaudado_mes: '1100.00',
        facturas_pagadas: 130,
        facturas_pendientes_mora: 20,
        saldo_mora_mes: '226.00',
      };

      const model = TankMonthlySummarySqlAdapter.toModel(row);
      expect(model.consumptionMonth).toBe('FEBRERO');
      expect(model.connectionsRead).toBe(150);
      expect(model.totalBilledMonth).toBe(1326);
      expect(model.overdueBalanceMonth).toBe(226);
    });

    it('should safely parse SQL Server 2000 ODBC bigint and Buffer values without crashing', () => {
      const odbcRow: TankMonthlySummarySqlRow = {
        mes_consumo: Buffer.from(' MARZO '),
        acometidas_leidas: BigInt(420),
        consumo_total_m3: BigInt(8950),
        consumo_promedio_m3: Buffer.from('21.31'),
        consumo_maximo_m3: BigInt(185),
        lecturas_consumo_cero: BigInt(14),
        total_facturado_agua: '4520.50',
        total_facturado_terceros: BigInt(310),
        recargos_generados: 45.1,
        total_facturado_intereses: null,
        total_facturado_mes: Buffer.from('4888.65'),
        monto_recaudado_mes: BigInt(4100),
        facturas_pagadas: BigInt(365),
        facturas_pendientes_mora: BigInt(55),
        saldo_mora_mes: '788.65',
      };

      const model = TankMonthlySummarySqlAdapter.toModel(odbcRow);
      expect(model.consumptionMonth).toBe('MARZO');
      expect(model.connectionsRead).toBe(420);
      expect(model.totalConsumptionM3).toBe(8950);
      expect(model.averageConsumptionM3).toBe(21.31);
      expect(model.totalBilledInterest).toBe(0);
      expect(model.totalBilledMonth).toBe(4888.65);
      expect(model.paidBills).toBe(365);
    });

    it('should map connection detail SQL row including nullable Date fields', () => {
      const invoiceDate = new Date('2026-08-15T00:00:00.000Z');
      const row: TankConnectionDetailSqlRow = {
        handle: ' H-10 ',
        nombre_sector: ' SECTOR NORTE ',
        acometida_id: ' 17-0010 ',
        cedula_titular: ' 1001112223 ',
        titular: ' LOPEZ MARIA ',
        ultima_lectura_anterior: '100',
        ultima_lectura_actual: '125',
        ultimo_consumo_m3: 25,
        ultima_novedad: null,
        promedio_mensual_m3: '20.00',
        desviacion_vs_promedio_m3: '5.00',
        consumo_acumulado_m3: 200,
        meses_leidos: 10,
        cant_novedades: 0,
        facturas_en_mora: 1,
        fecha_factura_mas_antigua: invoiceDate,
        deuda_agua_capital: '15.50',
        deuda_recargos_intereses: '1.25',
        deuda_total_mora: '16.75',
      };

      const model = TankConnectionDetailSqlAdapter.toModel(row);
      expect(model.handle).toBe('H-10');
      expect(model.connectionId).toBe('17-0010');
      expect(model.lastNovelty).toBeNull();
      expect(model.oldestOverdueInvoiceDate).toBe('2026-08-15T00:00:00.000Z');
      expect(model.totalOverdueDebt).toBe(16.75);
    });
  });

  describe('SQL Query Builders (SQL Server 2000 & 2022)', () => {
    it('should build SQL Server 2000 compatible queries filtering by codigo_tanque and Anio', () => {
      const filter = TankAnalyticsFilter.create({
        year: 2026,
        tankCode: 'TQ-RANCHO',
      });

      const summarySql =
        TankAnalyticsSQLServer2000Queries.buildMonthlySummaryQuery(filter);
      const detailSql =
        TankAnalyticsSQLServer2000Queries.buildConnectionsDetailQuery(filter);

      expect(summarySql).toContain('SET NOCOUNT ON;');
      expect(summarySql).toContain("SET @CodigoTanque = 'TQ-RANCHO';");
      expect(summarySql).toContain('SET @Anio = 2026;');
      expect(summarySql).toContain('codigo_tanque');
      expect(summarySql).not.toContain('DROP TABLE IF EXISTS');

      expect(detailSql).toContain('SET NOCOUNT ON;');
      expect(detailSql).toContain("SET @CodigoTanque = 'TQ-RANCHO';");
      expect(detailSql).toContain('SET @Anio = 2026;');
      expect(detailSql).toContain('#td_faltantes');
      expect(detailSql).not.toContain('DROP TABLE IF EXISTS');
    });

    it('should build parameterized SQL Server 2022 queries', () => {
      const filter = TankAnalyticsFilter.create({
        year: 2026,
        tankCode: 'TQ-RANCHO',
      });

      const summaryQuery =
        TankAnalyticsSQLServer2022Queries.buildMonthlySummaryQuery(filter);
      const detailQuery =
        TankAnalyticsSQLServer2022Queries.buildConnectionsDetailQuery(filter);

      expect(summaryQuery.params).toEqual([2026, 'TQ-RANCHO']);
      expect(detailQuery.params).toEqual([2026, 'TQ-RANCHO']);
      expect(summaryQuery.sql).toContain('DECLARE @Anio INT = ?;');
      expect(detailQuery.sql).toContain(
        'DECLARE @CodigoTanque VARCHAR(100) = ?;',
      );
    });
  });
});
