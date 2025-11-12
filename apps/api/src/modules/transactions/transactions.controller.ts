import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TransactionsQueryDto } from './dto/transactions-query.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { BatchImportDto } from './dto/batch-import.dto';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly svc: TransactionsService) {}

  @Get()
  list(@Query() q: TransactionsQueryDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.list(q, user?.sub!);
  }

  @Post()
  create(@Body() dto: CreateTransactionDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.create(dto, user?.sub!);
  }

  @Post('/imports/csv')
  importCsv(@Body() dto: BatchImportDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.importBatch(dto, user?.sub!);
  }
}
