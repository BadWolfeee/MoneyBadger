import { Body, Controller, Get, Post } from '@nestjs/common';
import { PricesService } from './prices.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('prices')
@ApiBearerAuth()
@Controller('prices')
export class PricesController {
  constructor(private readonly svc: PricesService) {}

  @Get('latest')
  latest() {
    return this.svc.latest();
  }

  @Post('eod/fetch')
  fetchEod(@Body() body: { tickers: string[] }) {
    return this.svc.fetchEod(body.tickers || []);
  }
}
