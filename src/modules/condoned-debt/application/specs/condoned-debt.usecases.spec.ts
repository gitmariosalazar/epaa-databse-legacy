import { Test, TestingModule } from '@nestjs/testing';
import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';
import {
  CONDONED_DEBT_ACCOUNT_REPOSITORY,
  ICondonedDebtAccountRepository,
} from '../../domain/contracts/condoned-debt-account.repository.interface';
import {
  CONDONED_DEBT_BREAKDOWN_REPOSITORY,
  ICondonedDebtBreakdownRepository,
} from '../../domain/contracts/condoned-debt-breakdown.repository.interface';
import {
  CONDONED_DEBT_INVOICE_REPOSITORY,
  ICondonedDebtInvoiceRepository,
} from '../../domain/contracts/condoned-debt-invoice.repository.interface';
import {
  CONDONED_DEBT_KPI_REPOSITORY,
  ICondonedDebtKpiRepository,
} from '../../domain/contracts/condoned-debt-kpi.repository.interface';
import {
  CondonedDebtAccountModel,
  PaginatedCondonedDebtAccountsModel,
} from '../../domain/schemas/model/condoned-debt-account.model';
import { CondonedDebtAgingBucketModel } from '../../domain/schemas/model/condoned-debt-aging-bucket.model';
import { CondonedDebtInvoiceModel } from '../../domain/schemas/model/condoned-debt-invoice.model';
import { CondonedDebtKpiSummaryModel } from '../../domain/schemas/model/condoned-debt-kpi-summary.model';
import { CondonedDebtYearlyBreakdownModel } from '../../domain/schemas/model/condoned-debt-yearly-breakdown.model';
import { CondonedDebtAccountLookupFilter } from '../../domain/value-objects/condoned-debt-account-lookup-filter.vo';
import { CondonedDebtAccountsFilter } from '../../domain/value-objects/condoned-debt-accounts-filter.vo';
import {
  CondonedDebtFilter,
  DEFAULT_CONDONED_END_DATE,
  DEFAULT_CONDONED_START_DATE,
} from '../../domain/value-objects/condoned-debt-filter.vo';
import { CondonedDebtSqlAdapter } from '../../infrastructure/adapters/condoned-debt-sql.adapter';
import { CondonedDebtController } from '../../infrastructure/controllers/condoned-debt.controller';
import {
  CondonedDebtAccountSqlRow,
  CondonedDebtAgingBucketSqlRow,
  CondonedDebtInvoiceSqlRow,
  CondonedDebtKpiSummarySqlRow,
  CondonedDebtYearlyBreakdownSqlRow,
} from '../../infrastructure/interfaces/sql/condoned-debt.sql.interface';
import { CondonedDebtSQLServer2000Queries } from '../../infrastructure/repositories/sqlserver/queries/condoned-debt-sqlserver2000.queries';
import { CondonedDebtSQLServer2022Queries } from '../../infrastructure/repositories/sqlserver/queries/condoned-debt-sqlserver2022.queries';
import { GetCondonedDebtAccountInvoicesUseCase } from '../usecases/get-condoned-debt-account-invoices.use-case';
import { GetCondonedDebtAccountsUseCase } from '../usecases/get-condoned-debt-accounts.use-case';
import { GetCondonedDebtAgingBucketsUseCase } from '../usecases/get-condoned-debt-aging-buckets.use-case';
import { GetCondonedDebtKpiSummaryUseCase } from '../usecases/get-condoned-debt-kpi-summary.use-case';
import { GetCondonedDebtYearlyBreakdownUseCase } from '../usecases/get-condoned-debt-yearly-breakdown.use-case';

describe('CondonedDebt Module (Clean Architecture & SOLID)', () => {
  let controller: CondonedDebtController;
  let getAccountInvoicesUseCase: GetCondonedDebtAccountInvoicesUseCase;

  const mockKpiModel = new CondonedDebtKpiSummaryModel({
    totalClients: 120,
    totalCadastralKeys: 135,
    totalAccounts: 140,
    totalOverdueBills: 820,
    totalEpaaValue: 14500.75,
    totalThirdPartyValue: 1250.5,
    totalOldImprovementsInterest: 310.25,
    totalSurcharge: 480.1,
    totalOldSurcharge: 90.0,
    totalDebtAmount: 15291.1,
    averageMonthsPastDue: 5.86,
    minMonthsPastDue: 1,
    maxMonthsPastDue: 48,
    averageDebtPerAccount: 109.22,
    maxDebtPerAccount: 1850.0,
    accountsWithSingleMonth: 28,
    accountsOver6Months: 45,
    accountsOver12Months: 22,
    accountsOver24Months: 8,
    oldestEmissionDate: '2013-01-10T00:00:00.000Z',
    newestEmissionDate: '2018-03-20T00:00:00.000Z',
    oldestDueDate: '2013-02-10T00:00:00.000Z',
    newestDueDate: '2018-04-20T00:00:00.000Z',
    maxDaysSinceDue: 5000,
    maxDaysSinceEmission: 5030,
  });

  const mockAccountModel = new CondonedDebtAccountModel({
    cadastralKey: '17-0142',
    clientId: '1002345678',
    name: 'PEREZ JUAN',
    monthsPastDue: 1,
    totalEpaaValue: 18.5,
    totalThirdPartyValue: 2.0,
    totalOldImprovementsInterest: 0,
    totalSurcharge: 1.5,
    totalOldSurcharge: 0,
    totalDebtAmount: 20.0,
    oldestEmissionDate: '2016-05-01T00:00:00.000Z',
    newestEmissionDate: '2016-05-01T00:00:00.000Z',
    oldestDueDate: '2016-06-01T00:00:00.000Z',
    newestDueDate: '2016-06-01T00:00:00.000Z',
    daysSinceDue: 3866,
    daysSinceEmission: 3897,
  });

  const mockPaginatedAccounts: PaginatedCondonedDebtAccountsModel = {
    items: [mockAccountModel],
    total: 1,
    limit: 50,
    offset: 0,
    page: 1,
    totalPages: 1,
  };

  const mockInvoiceModel = new CondonedDebtInvoiceModel({
    incomeCode: 987654,
    cadastralKey: '17-0142',
    clientId: '1002345678',
    name: 'PEREZ JUAN',
    address: 'AV. PRINCIPAL 123',
    titleCode: 'AGP',
    emissionDate: '2016-05-01T00:00:00.000Z',
    dueDate: '2016-06-01T00:00:00.000Z',
    emissionUser: 'ADMIN',
    condonedFlag: '1',
    epaaValue: 18.5,
    thirdPartyValue: 2.0,
    oldImprovementsInterest: 0,
    surcharge: 1.5,
    oldSurcharge: 0,
    totalDebtAmount: 20.0,
    daysSinceDue: 3866,
    daysSinceEmission: 3897,
  });

  const mockYearlyModel = new CondonedDebtYearlyBreakdownModel({
    year: 2016,
    totalClients: 30,
    totalCadastralKeys: 32,
    totalOverdueBills: 180,
    totalEpaaValue: 3200.0,
    totalThirdPartyValue: 240.0,
    totalOldImprovementsInterest: 50.0,
    totalSurcharge: 100.0,
    totalOldSurcharge: 10.0,
    totalDebtAmount: 3350.0,
    oldestEmissionDate: '2016-01-05T00:00:00.000Z',
    newestEmissionDate: '2016-12-20T00:00:00.000Z',
  });

  const mockAgingBucketModel = new CondonedDebtAgingBucketModel({
    bucketOrder: 1,
    bucketCode: '1_MONTH',
    bucketLabel: '1 month',
    accountsCount: 28,
    clientsCount: 26,
    totalOverdueBills: 28,
    totalEpaaValue: 500.0,
    totalThirdPartyValue: 40.0,
    totalOldImprovementsInterest: 5.0,
    totalSurcharge: 20.0,
    totalDebtAmount: 525.0,
    averageDebtPerAccount: 18.75,
  });

  const findKpiSummaryMock = jest.fn<
    Promise<CondonedDebtKpiSummaryModel>,
    [CondonedDebtFilter]
  >();
  const findAccountsMock = jest.fn<
    Promise<PaginatedCondonedDebtAccountsModel>,
    [CondonedDebtAccountsFilter]
  >();
  const findAccountInvoicesMock = jest.fn<
    Promise<CondonedDebtInvoiceModel[]>,
    [CondonedDebtAccountLookupFilter]
  >();
  const findYearlyBreakdownMock = jest.fn<
    Promise<CondonedDebtYearlyBreakdownModel[]>,
    [CondonedDebtFilter]
  >();
  const findAgingBucketsMock = jest.fn<
    Promise<CondonedDebtAgingBucketModel[]>,
    [CondonedDebtFilter]
  >();

  const mockKpiRepo: ICondonedDebtKpiRepository = {
    findKpiSummary: findKpiSummaryMock,
  };
  const mockAccountRepo: ICondonedDebtAccountRepository = {
    findAccounts: findAccountsMock,
  };
  const mockInvoiceRepo: ICondonedDebtInvoiceRepository = {
    findAccountInvoices: findAccountInvoicesMock,
  };
  const mockBreakdownRepo: ICondonedDebtBreakdownRepository = {
    findYearlyBreakdown: findYearlyBreakdownMock,
    findAgingBuckets: findAgingBucketsMock,
  };

  beforeEach(async () => {
    findKpiSummaryMock.mockReset().mockResolvedValue(mockKpiModel);
    findAccountsMock.mockReset().mockResolvedValue(mockPaginatedAccounts);
    findAccountInvoicesMock.mockReset().mockResolvedValue([mockInvoiceModel]);
    findYearlyBreakdownMock.mockReset().mockResolvedValue([mockYearlyModel]);
    findAgingBucketsMock.mockReset().mockResolvedValue([mockAgingBucketModel]);

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [CondonedDebtController],
      providers: [
        GetCondonedDebtKpiSummaryUseCase,
        GetCondonedDebtAccountsUseCase,
        GetCondonedDebtAccountInvoicesUseCase,
        GetCondonedDebtYearlyBreakdownUseCase,
        GetCondonedDebtAgingBucketsUseCase,
        {
          provide: CONDONED_DEBT_KPI_REPOSITORY,
          useValue: mockKpiRepo,
        },
        {
          provide: CONDONED_DEBT_ACCOUNT_REPOSITORY,
          useValue: mockAccountRepo,
        },
        {
          provide: CONDONED_DEBT_INVOICE_REPOSITORY,
          useValue: mockInvoiceRepo,
        },
        {
          provide: CONDONED_DEBT_BREAKDOWN_REPOSITORY,
          useValue: mockBreakdownRepo,
        },
      ],
    }).compile();

    controller = moduleRef.get<CondonedDebtController>(CondonedDebtController);
    getAccountInvoicesUseCase =
      moduleRef.get<GetCondonedDebtAccountInvoicesUseCase>(
        GetCondonedDebtAccountInvoicesUseCase,
      );
  });

  describe('Value Objects Validation', () => {
    it('should apply default condoned date range when inputs are omitted', () => {
      const filter = CondonedDebtFilter.create({});
      expect(filter.startDate).toBe(DEFAULT_CONDONED_START_DATE);
      expect(filter.endDate).toBe(DEFAULT_CONDONED_END_DATE);
      expect(filter.startDateCompact).toBe('20130105');
      expect(filter.endDateCompact).toBe('20180330');
    });

    it('should accept compact YYYYMMDD dates and trim identifiers', () => {
      const filter = CondonedDebtFilter.create({
        startDate: '20140101',
        endDate: '20171231',
        cadastralKey: '  17-0142  ',
        clientId: ' 1002345678 ',
        minMonths: '2',
        maxMonths: '12',
      });

      expect(filter.startDate).toBe('2014-01-01');
      expect(filter.endDate).toBe('2017-12-31');
      expect(filter.cadastralKey).toBe('17-0142');
      expect(filter.clientId).toBe('1002345678');
      expect(filter.minMonths).toBe(2);
      expect(filter.maxMonths).toBe(12);
    });

    it('should reject invalid dates, reversed ranges, and SQL injection identifiers', () => {
      expect(() =>
        CondonedDebtFilter.create({
          startDate: '2018-03-30',
          endDate: '2013-01-05',
        }),
      ).toThrow(ValidationDomainException);

      expect(() =>
        CondonedDebtFilter.create({
          cadastralKey: "17-0142'; DROP TABLE Datos_ingreso;--",
        }),
      ).toThrow(ValidationDomainException);

      expect(() =>
        CondonedDebtFilter.create({ minMonths: 10, maxMonths: 5 }),
      ).toThrow(ValidationDomainException);
    });

    it('should validate pagination and sorting in CondonedDebtAccountsFilter', () => {
      const filter = CondonedDebtAccountsFilter.create({
        page: '3',
        limit: '25',
        sortBy: 'totalDebtAmount',
        sortOrder: 'asc',
      });

      expect(filter.limit).toBe(25);
      expect(filter.page).toBe(3);
      expect(filter.offset).toBe(50);
      expect(filter.sortBy).toBe('totalDebtAmount');
      expect(filter.sortOrder).toBe('ASC');

      expect(() => CondonedDebtAccountsFilter.create({ limit: 1000 })).toThrow(
        ValidationDomainException,
      );
      expect(() =>
        CondonedDebtAccountsFilter.create({ sortBy: 'unknownField' }),
      ).toThrow(ValidationDomainException);
    });

    it('should require at least one identifier for CondonedDebtAccountLookupFilter', () => {
      expect(() => CondonedDebtAccountLookupFilter.create({})).toThrow(
        ValidationDomainException,
      );

      const lookup = CondonedDebtAccountLookupFilter.create({
        cadastralKey: '17-0142',
      });
      expect(lookup.baseFilter.cadastralKey).toBe('17-0142');
    });
  });

  describe('Controller & Use Cases', () => {
    it('should return KPI summary via Kafka payload', async () => {
      const result = await controller.getKpiSummary({
        clientId: '1002345678',
      });

      expect(findKpiSummaryMock).toHaveBeenCalledTimes(1);
      expect(findKpiSummaryMock.mock.calls[0][0].clientId).toBe('1002345678');
      expect(result.totalAccounts).toBe(140);
      expect(result.accountsWithSingleMonth).toBe(28);
    });

    it('should return paginated accounts supporting single-month accounts', async () => {
      const result = await controller.getAccounts(undefined, {
        search: '17-0142',
        page: 1,
        limit: 50,
      });

      expect(findAccountsMock).toHaveBeenCalledTimes(1);
      expect(findAccountsMock.mock.calls[0][0].baseFilter.search).toBe(
        '17-0142',
      );
      expect(result.total).toBe(1);
      expect(result.items[0].monthsPastDue).toBe(1);
    });

    it('should return itemized invoices for a specific cadastralKey or clientId', async () => {
      const result = await controller.getAccountInvoices({
        cadastralKey: '17-0142',
      });

      expect(findAccountInvoicesMock).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0].incomeCode).toBe(987654);

      await expect(getAccountInvoicesUseCase.execute({})).rejects.toThrow(
        ValidationDomainException,
      );
    });

    it('should return yearly breakdown and aging buckets', async () => {
      const yearly = await controller.getYearlyBreakdown({});
      const buckets = await controller.getAgingBuckets({});

      expect(yearly).toHaveLength(1);
      expect(yearly[0].year).toBe(2016);
      expect(buckets).toHaveLength(1);
      expect(buckets[0].bucketCode).toBe('1_MONTH');
    });
  });

  describe('SQL Adapters (ODBC BigInt & Buffer Resilience)', () => {
    it('should safely map ODBC rows across all projections', () => {
      const kpiRow: CondonedDebtKpiSummarySqlRow = {
        total_clients: BigInt(10),
        total_cadastral_keys: BigInt(12),
        total_accounts: BigInt(12),
        total_overdue_bills: BigInt(45),
        total_epaa_value: Buffer.from('1200.50'),
        total_third_party_value: '100.25',
        total_old_improvements_interest: null,
        total_surcharge: 40.5,
        total_old_surcharge: 0,
        total_debt_amount: '1241.00',
        average_months_past_due: '3.75',
        min_months_past_due: 1,
        max_months_past_due: 14,
        average_debt_per_account: '103.42',
        max_debt_per_account: '320.00',
        accounts_with_single_month: BigInt(3),
        accounts_over_6_months: BigInt(2),
        accounts_over_12_months: BigInt(1),
        accounts_over_24_months: BigInt(0),
        oldest_emission_date: new Date('2013-02-01T00:00:00.000Z'),
        newest_emission_date: new Date('2018-01-15T00:00:00.000Z'),
        oldest_due_date: null,
        newest_due_date: null,
        max_days_since_due: BigInt(4000),
        max_days_since_emission: BigInt(4030),
      };

      const kpi = CondonedDebtSqlAdapter.toKpiSummaryModel(kpiRow);
      expect(kpi.totalClients).toBe(10);
      expect(kpi.totalEpaaValue).toBe(1200.5);
      expect(kpi.oldestEmissionDate).toBe('2013-02-01T00:00:00.000Z');
      expect(
        CondonedDebtSqlAdapter.toKpiSummaryModel(undefined).totalAccounts,
      ).toBe(0);

      const accountRow: CondonedDebtAccountSqlRow = {
        cadastral_key: Buffer.from(' 17-0142 '),
        client_id: Buffer.from(' 1002345678 '),
        name: Buffer.from(' PEREZ JUAN '),
        months_past_due: BigInt(1),
        total_epaa_value: '25.50',
        total_third_party_value: '2.00',
        total_old_improvements_interest: '0',
        total_surcharge: '1.50',
        total_old_surcharge: '0',
        total_debt_amount: '27.00',
        emision_date_more_old: new Date('2015-04-01T00:00:00.000Z'),
        emision_date_more_recent: new Date('2015-04-01T00:00:00.000Z'),
        due_date_more_old: new Date('2015-05-01T00:00:00.000Z'),
        due_date_more_recent: new Date('2015-05-01T00:00:00.000Z'),
        days_since_due: BigInt(4200),
        days_since_emission: BigInt(4230),
      };
      const account = CondonedDebtSqlAdapter.toAccountModel(accountRow);
      expect(account.cadastralKey).toBe('17-0142');
      expect(account.monthsPastDue).toBe(1);

      const invoiceRow: CondonedDebtInvoiceSqlRow = {
        income_code: BigInt(12345),
        cadastral_key: '17-0142',
        client_id: '1002345678',
        name: 'PEREZ JUAN',
        address: 'CALLE 1',
        title_code: 'AGP',
        emission_date: new Date('2015-04-01T00:00:00.000Z'),
        due_date: new Date('2015-05-01T00:00:00.000Z'),
        emission_user: 'USER1',
        condoned_flag: '1',
        epaa_value: '25.50',
        third_party_value: '2.00',
        old_improvements_interest: '0',
        surcharge: '1.50',
        old_surcharge: '0',
        total_debt_amount: '27.00',
        days_since_due: 4200,
        days_since_emission: 4230,
      };
      expect(CondonedDebtSqlAdapter.toInvoiceModel(invoiceRow).incomeCode).toBe(
        12345,
      );

      const yearlyRow: CondonedDebtYearlyBreakdownSqlRow = {
        year: 2015,
        total_clients: 20,
        total_cadastral_keys: 22,
        total_overdue_bills: 90,
        total_epaa_value: '1800',
        total_third_party_value: '120',
        total_old_improvements_interest: '15',
        total_surcharge: '60',
        total_old_surcharge: '5',
        total_debt_amount: '1875',
        oldest_emission_date: '2015-01-10',
        newest_emission_date: '2015-12-20',
      };
      expect(
        CondonedDebtSqlAdapter.toYearlyBreakdownModel(yearlyRow).year,
      ).toBe(2015);

      const bucketRow: CondonedDebtAgingBucketSqlRow = {
        bucket_order: 2,
        bucket_code: '2_TO_3_MONTHS',
        bucket_label: '2-3 months',
        accounts_count: 15,
        clients_count: 14,
        total_overdue_bills: 36,
        total_epaa_value: '720',
        total_third_party_value: '50',
        total_old_improvements_interest: '10',
        total_surcharge: '25',
        total_debt_amount: '755',
        average_debt_per_account: '50.33',
      };
      expect(
        CondonedDebtSqlAdapter.toAgingBucketModel(bucketRow).bucketCode,
      ).toBe('2_TO_3_MONTHS');
    });
  });

  describe('SQL Query Builders (Single Table Only, Zero tasa_basura, SS2000 & SS2022)', () => {
    it('should build SQL Server 2000 queries using only dbo.Datos_ingreso and avoiding tasa_basura', () => {
      const baseFilter = CondonedDebtFilter.create({ search: '17-01' });
      const accountsFilter = CondonedDebtAccountsFilter.create({
        search: '17-01',
        page: 2,
        limit: 20,
      });
      const lookupFilter = CondonedDebtAccountLookupFilter.create({
        cadastralKey: '17-0142',
      });

      const queries = [
        CondonedDebtSQLServer2000Queries.buildKpiSummaryQuery(baseFilter),
        CondonedDebtSQLServer2000Queries.buildAccountsCountQuery(
          accountsFilter,
        ),
        CondonedDebtSQLServer2000Queries.buildAccountsListQuery(accountsFilter),
        CondonedDebtSQLServer2000Queries.buildAccountInvoicesQuery(
          lookupFilter,
        ),
        CondonedDebtSQLServer2000Queries.buildYearlyBreakdownQuery(baseFilter),
        CondonedDebtSQLServer2000Queries.buildAgingBucketsQuery(baseFilter),
      ];

      for (const sql of queries) {
        expect(sql).toContain('FROM dbo.Datos_ingreso di WITH (NOLOCK)');
        expect(sql).toContain("di.Fecha_Ingreso >= '20130105'");
        expect(sql).toContain("di.Fecha_Ingreso < '20180330'");
        expect(sql).toContain('di.condonado = 1');
        expect(sql).toContain('di.Fecha_Pago IS NULL');
        expect(sql).toContain('di.Estado_Ingreso IS NULL');
        expect(sql).toContain('di.convenio IS NULL');
        expect(sql.toLowerCase()).not.toContain('tasa_basura');
        expect(sql.toLowerCase()).not.toContain('descuento_tb');
        expect(sql.toLowerCase()).not.toContain('join ');
        expect(sql).not.toContain('HAVING COUNT(di.Cod_Ingreso) > 1');
        expect(sql).not.toContain('OFFSET ');
      }
    });

    it('should build parameterized SQL Server 2022 queries avoiding tasa_basura and joins', () => {
      const baseFilter = CondonedDebtFilter.create({
        cadastralKey: '17-0142',
        clientId: '1002345678',
      });
      const accountsFilter = CondonedDebtAccountsFilter.create({
        search: '17-01',
        page: 2,
        limit: 25,
      });
      const lookupFilter = CondonedDebtAccountLookupFilter.create({
        clientId: '1002345678',
      });

      const kpiQuery =
        CondonedDebtSQLServer2022Queries.buildKpiSummaryQuery(baseFilter);
      const countQuery =
        CondonedDebtSQLServer2022Queries.buildAccountsCountQuery(
          accountsFilter,
        );
      const listQuery =
        CondonedDebtSQLServer2022Queries.buildAccountsListQuery(accountsFilter);
      const invoicesQuery =
        CondonedDebtSQLServer2022Queries.buildAccountInvoicesQuery(
          lookupFilter,
        );
      const yearlyQuery =
        CondonedDebtSQLServer2022Queries.buildYearlyBreakdownQuery(baseFilter);
      const bucketsQuery =
        CondonedDebtSQLServer2022Queries.buildAgingBucketsQuery(baseFilter);

      expect(kpiQuery.params).toEqual([
        '20130105',
        '20180330',
        '17-0142',
        '1002345678',
      ]);
      expect(listQuery.params).toEqual([
        '20130105',
        '20180330',
        '17-01%',
        '17-01%',
        25,
        25,
      ]);
      expect(listQuery.sql).toContain('OFFSET ? ROWS FETCH NEXT ? ROWS ONLY');

      for (const built of [
        kpiQuery,
        countQuery,
        listQuery,
        invoicesQuery,
        yearlyQuery,
        bucketsQuery,
      ]) {
        expect(built.sql).toContain('FROM dbo.Datos_ingreso di WITH (NOLOCK)');
        expect(built.sql.toLowerCase()).not.toContain('tasa_basura');
        expect(built.sql.toLowerCase()).not.toContain('descuento_tb');
        expect(built.sql.toLowerCase()).not.toContain('join ');
      }
    });
  });
});
