import { Controller, Get, Post, Put } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ReadingService } from '../../application/services/reading.service';
import { CreateReadingLegacyRequest } from '../../domain/schemas/dto/request/create.reading.request';
import { FindCurrentReadingParams } from '../../domain/schemas/dto/request/find-current-reading.paramss';
import { UpdateReadingRequest } from '../../domain/schemas/dto/request/update.reading.request';
import { DisabledConnectionRequest } from '../../domain/schemas/dto/request/disabled-connection';

@Controller('readings')
export class ReadingController {
  constructor(private readonly readingService: ReadingService) {}

  @Post('create-reading-legacy')
  @MessagePattern('epaa-legacy.reading.create-reading-legacy')
  async createReading(@Payload() reading: CreateReadingLegacyRequest) {
    return await this.readingService.createReading(reading);
  }

  @Get('find-current-reading')
  @MessagePattern('epaa-legacy.reading.find-current-reading')
  findCurrentReading(@Payload() params: FindCurrentReadingParams) {
    return this.readingService.findCurrentReading(params);
  }

  @Put('update-current-reading')
  @MessagePattern('epaa-legacy.reading.update-current-reading')
  async updateCurrentReading(
    @Payload()
    data: {
      params: FindCurrentReadingParams;
      request: UpdateReadingRequest;
    },
  ) {
    return await this.readingService.updateCurrentReading(
      data.params,
      data.request,
    );
  }

  @Put('update-special-current-reading')
  @MessagePattern('epaa-legacy.reading.update-special-current-reading')
  async updateSpecialCurrentReading(
    @Payload()
    data: {
      params: FindCurrentReadingParams;
      request: UpdateReadingRequest;
    },
  ) {
    return await this.readingService.updateSpecialCurrentReading(
      data.params,
      data.request,
    );
  }

  @Get('calculate-reading-value')
  @MessagePattern('epaa-legacy.reading.calculate-reading-value')
  calculateReadingValue(
    @Payload()
    params: {
      cadastralKey: string;
      consumptionM3: number;
    },
  ) {
    console.log(
      `Received calculateReadingValue request: ${JSON.stringify(params)}`,
    );
    return this.readingService.calculateReadingValue(
      params.cadastralKey,
      params.consumptionM3,
    );
  }

  @Get('get-dashboard-kpis-by-period')
  @MessagePattern('epaa-legacy.reading.get-dashboard-kpis-by-period')
  async getDashboardKpisByPeriod(
    @Payload()
    params: {
      year: number;
      month: string;
    },
  ) {
    return await this.readingService.getDashboardKpisByPeriod(
      params.year,
      params.month,
    );
  }

  @Get('get-dashboard-kpis-by-year')
  @MessagePattern('epaa-legacy.reading.get-dashboard-kpis-by-year')
  async getDashboardKpisByYear(@Payload() params: { year: number }) {
    return await this.readingService.getDashboardKpisByYear(params.year);
  }

  @Get('get-dashboard-kpis-by-year-and-sector')
  @MessagePattern('epaa-legacy.reading.get-dashboard-kpis-by-year-and-sector')
  async getDashboardKpisByYearAndSector(
    @Payload()
    params: {
      year: number;
      sector: string;
    },
  ) {
    return await this.readingService.getDashboardKpisByYearAndSector(
      params.year,
      params.sector,
    );
  }

  @Get('find-latest-meter-reading')
  @MessagePattern('epaa-legacy.reading.find-latest-meter-reading')
  async findLatestMeterReading(@Payload() params: { cadastralKey: string }) {
    return await this.readingService.findLatestMeterReading(
      params.cadastralKey,
    );
  }

  @Get('disable-connection')
  @MessagePattern('epaa-legacy.reading.disable-connection')
  async disableConnection(@Payload() params: DisabledConnectionRequest) {
    console.log(
      `📥 [KAFKA CONSUMER] Recibida solicitud de suspensión: Sector ${params.sector}, Cuenta ${params.account}`,
    );
    return await this.readingService.disableConnection(params);
  }
}
