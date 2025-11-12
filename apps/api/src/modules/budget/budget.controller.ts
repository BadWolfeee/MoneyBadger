import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SummaryQueryDto } from './dto/summary-query.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateRuleDto } from './dto/create-rule.dto';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('budget')
@ApiBearerAuth()
@Controller('budget')
export class BudgetController {
  constructor(private readonly svc: BudgetService) {}

  @Get('summary')
  summary(@Query() q: SummaryQueryDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.summary(q, user?.sub!);
  }

  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.createCategory(dto, user?.sub!);
  }

  @Post('rules')
  createRule(@Body() dto: CreateRuleDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.createRule(dto, user?.sub!);
  }
}
