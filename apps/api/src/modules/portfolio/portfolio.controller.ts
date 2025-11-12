import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateHoldingDto } from './dto/create-holding.dto';
import { CreateLotDto } from './dto/create-lot.dto';
import { ValuationQueryDto } from './dto/valuation-query.dto';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('portfolio')
@ApiBearerAuth()
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly svc: PortfolioService) {}

  @Get('holdings')
  holdings(@CurrentUser() user?: { sub: string }) {
    return this.svc.holdings(user?.sub!);
  }

  @Post('holdings')
  createHolding(@Body() dto: CreateHoldingDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.createHolding(dto, user?.sub!);
  }

  @Post('lots')
  createLot(@Body() dto: CreateLotDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.createLot(dto, user?.sub!);
  }

  @Get('valuation')
  valuation(@Query() q: ValuationQueryDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.valuation(q, user?.sub!);
  }
}
