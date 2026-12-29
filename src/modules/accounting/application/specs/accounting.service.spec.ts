import { firstValueFrom } from 'rxjs';
import { Test } from '@nestjs/testing';
import { CustomTransportStrategy, Server } from '@nestjs/microservices';
import { AccountingService } from '../services/accounting.service';
import { AccountingController } from '../../infrastructure/controllers/accounting.controller';
import { UpdateDailyInterestsService } from '../services/update-daily-interests.service';
import { InterfaceAccountingRepository } from '../../domain/contracts/accounting.interface.repository';
import { InterfaceExternalPayrollRepository } from '../../domain/contracts/external-payroll.interface.repository';
import { InterfaceEntryDataRepository } from '../../domain/contracts/entry-data.interface.repository';
import { InterfaceGeneralCollectionRepository } from '../../domain/contracts/general-collection.interface.repository';
import { InterfaceAgreementsRepository } from '../../domain/contracts/agreements.interface.repository';
import { AccountingConnectionNotFoundException } from '../../domain/exceptions/accounting-connection-not-found.exception';
import { DomainRpcExceptionFilter } from '../../../../shared/errors/filters/domain-rpc-exception.filter';
import { PendingReadingResponse } from '../../domain/schemas/dto/response/accounting.response';

class InMemoryRpcServer extends Server implements CustomTransportStrategy {
  listen(callback: () => void) {
    callback();
  }
  close() {}
  on() {}
  unwrap<T>(): T {
    return undefined as T;
  }
}

describe('AccountingService.findPendingReadingsByCadastralKeyOrCardId', () => {
  let accountingRepository: jest.Mocked<InterfaceAccountingRepository>;
  let externalPayrollRepository: jest.Mocked<InterfaceExternalPayrollRepository>;
  let entryDataRepository: jest.Mocked<InterfaceEntryDataRepository>;
  let generalCollectionRepository: jest.Mocked<InterfaceGeneralCollectionRepository>;
  let agreementsRepository: jest.Mocked<InterfaceAgreementsRepository>;
  let service: AccountingService;

  beforeEach(() => {
    accountingRepository = {
      verifyReadingExists: jest.fn(),
      findPendingReadingsByCadastralKeyOrCardId: jest.fn(),
      findPendingReadingsByCadastralKeyOrCardIdAll: jest.fn(),
      findHistoryInvoicesByCadastralKeyOrCardId: jest.fn(),
    } as unknown as jest.Mocked<InterfaceAccountingRepository>;

    externalPayrollRepository = {
      getPayrollsByIdentification: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<InterfaceExternalPayrollRepository>;

    entryDataRepository =
      {} as unknown as jest.Mocked<InterfaceEntryDataRepository>;
    generalCollectionRepository =
      {} as unknown as jest.Mocked<InterfaceGeneralCollectionRepository>;
    agreementsRepository =
      {} as unknown as jest.Mocked<InterfaceAgreementsRepository>;

    service = new AccountingService(
      accountingRepository,
      externalPayrollRepository,
      entryDataRepository,
      generalCollectionRepository,
      agreementsRepository,
    );
  });

  it('throws pure AccountingConnectionNotFoundException (404, non-retryable) when cadastral key or card ID does not exist', async () => {
    accountingRepository.verifyReadingExists.mockResolvedValue(false);

    await expect(
      service.findPendingReadingsByCadastralKeyOrCardId('14-2934'),
    ).rejects.toMatchObject({
      name: 'AccountingConnectionNotFoundException',
      code: 'ACCOUNTING_CONNECTION_NOT_FOUND',
      statusCode: 404,
      isRetryable: false,
      message:
        'No connection or readings found for cadastral key or card ID: 14-2934',
    });

    await expect(
      service.findPendingReadingsByCadastralKeyOrCardId('14-2934'),
    ).rejects.toBeInstanceOf(AccountingConnectionNotFoundException);

    expect(
      accountingRepository.findPendingReadingsByCadastralKeyOrCardId,
    ).not.toHaveBeenCalled();
  });

  it('returns empty array when connection exists but has no pending readings', async () => {
    accountingRepository.verifyReadingExists.mockResolvedValue(true);
    accountingRepository.findPendingReadingsByCadastralKeyOrCardId.mockResolvedValue(
      [],
    );

    const result =
      await service.findPendingReadingsByCadastralKeyOrCardId('14-293');

    expect(result).toEqual([]);
    expect(
      accountingRepository.findPendingReadingsByCadastralKeyOrCardId,
    ).toHaveBeenCalledWith('14-293');
  });

  it('returns pending readings when connection exists and has unpaid records', async () => {
    const reading = {
      cardId: '1001234567',
      cadastralKey: '14-293',
      month: 'ENERO',
      year: 2026,
      consumption: 10,
      currentReading: 120,
      total: 15,
      adjustedTotal: 15,
    } as PendingReadingResponse;

    accountingRepository.verifyReadingExists.mockResolvedValue(true);
    accountingRepository.findPendingReadingsByCadastralKeyOrCardId.mockResolvedValue(
      [reading],
    );

    const result =
      await service.findPendingReadingsByCadastralKeyOrCardId('14-293');

    expect(result).toEqual([reading]);
  });

  it('maps AccountingConnectionNotFoundException to a 404 RPC error payload via DomainRpcExceptionFilter', async () => {
    const filter = new DomainRpcExceptionFilter();
    const exception = new AccountingConnectionNotFoundException('14-2934');

    await expect(
      firstValueFrom(filter.catch(exception, {} as any)),
    ).rejects.toEqual({
      statusCode: 404,
      code: 'ACCOUNTING_CONNECTION_NOT_FOUND',
      message:
        'No connection or readings found for cadastral key or card ID: 14-2934',
    });
  });

  it('binds DomainRpcExceptionFilter to @MessagePattern handlers in hybrid app when deferInitialization is true', async () => {
    accountingRepository.verifyReadingExists.mockResolvedValue(false);

    const moduleRef = await Test.createTestingModule({
      controllers: [AccountingController],
      providers: [
        { provide: AccountingService, useValue: service },
        { provide: UpdateDailyInterestsService, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    const app = moduleRef.createNestApplication();
    const strategy = new InMemoryRpcServer();
    const microservice = app.connectMicroservice(
      { strategy },
      { inheritAppConfig: false, deferInitialization: true },
    );
    microservice.useGlobalFilters(new DomainRpcExceptionFilter());
    await microservice.init();

    const handler = strategy.getHandlerByPattern(
      'epaa-legacy.accounting.find-pending-readings-by-cadastral-key-or-card-id',
    );
    expect(handler).toBeDefined();

    const result$ = await handler!('14-2935', {} as any);
    await expect(firstValueFrom(result$)).rejects.toEqual({
      statusCode: 404,
      code: 'ACCOUNTING_CONNECTION_NOT_FOUND',
      message:
        'No connection or readings found for cadastral key or card ID: 14-2935',
    });

    await app.close();
  });

  it('throws AccountingConnectionNotFoundException in findPendingReadingsByCadastralKeyOrCardIdAll when connection does not exist', async () => {
    accountingRepository.verifyReadingExists.mockResolvedValue(false);

    await expect(
      service.findPendingReadingsByCadastralKeyOrCardIdAll('14-2935'),
    ).rejects.toBeInstanceOf(AccountingConnectionNotFoundException);

    expect(
      accountingRepository.findPendingReadingsByCadastralKeyOrCardIdAll,
    ).not.toHaveBeenCalled();
  });

  it('throws AccountingConnectionNotFoundException in findHistoryInvoicesByCadastralKeyOrCardId when connection does not exist', async () => {
    accountingRepository.verifyReadingExists.mockResolvedValue(false);

    await expect(
      service.findHistoryInvoicesByCadastralKeyOrCardId('14-2935', {
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      }),
    ).rejects.toBeInstanceOf(AccountingConnectionNotFoundException);

    expect(
      accountingRepository.findHistoryInvoicesByCadastralKeyOrCardId,
    ).not.toHaveBeenCalled();
  });
});
