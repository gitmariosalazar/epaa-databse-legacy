import { ReadingService } from '../services/reading.service';
import { InterfaceReadingsRepository } from '../../domain/contracts/readings.interface.repository';
import { ReadingNotFoundException } from '../../domain/exceptions/reading-not-found.exception';
import { ValidationDomainException } from '../../../../shared/domain/exceptions/validation-domain.exception';

describe('ReadingService domain exception contracts', () => {
  let repository: jest.Mocked<InterfaceReadingsRepository>;
  let service: ReadingService;

  beforeEach(() => {
    repository = {
      createReading: jest.fn(),
      findCurrentReading: jest.fn(),
      updateCurrentReading: jest.fn(),
      updateSpecialCurrentReading: jest.fn(),
      calculateReadingValue: jest.fn(),
      getDashboardKpisByPeriod: jest.fn(),
      getDashboardKpisByYear: jest.fn(),
      getDashboardKpisByYearAndSector: jest.fn(),
      findLatestMeterReading: jest.fn(),
      disableConnection: jest.fn(),
    };
    service = new ReadingService(repository);
  });

  it('throws pure ReadingNotFoundException (not RpcException) in updateSpecialCurrentReading when record does not exist', async () => {
    repository.findCurrentReading.mockResolvedValue(null);

    await expect(
      service.updateSpecialCurrentReading(
        {
          sector: 14,
          account: 293,
          year: 2026,
          month: 'OCTUBRE',
          readingId: '2541243',
        },
        {
          previousReading: 10,
          currentReading: 20,
          novelty: 'NORMAL',
          cadastralKey: '14-293',
        } as any,
      ),
    ).rejects.toBeInstanceOf(ReadingNotFoundException);
  });

  it('throws ValidationDomainException when required fields are missing in updateSpecialCurrentReading', async () => {
    await expect(
      service.updateSpecialCurrentReading(
        {
          sector: 14,
          account: 293,
          year: 2026,
          month: 'OCTUBRE',
          readingId: '2541243',
        },
        {} as any,
      ),
    ).rejects.toBeInstanceOf(ValidationDomainException);
  });
});
