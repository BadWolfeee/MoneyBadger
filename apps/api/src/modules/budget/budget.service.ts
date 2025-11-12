import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SummaryQueryDto } from './dto/summary-query.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateRuleDto } from './dto/create-rule.dto';

@Injectable()
export class BudgetService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(q: SummaryQueryDto, userId: string) {
    const range = getMonthRange(q.month);
    const tx = await this.prisma.transaction.groupBy({
      by: ['currency'],
      where: {
        account: { userId },
        date: { gte: range.from, lte: range.to },
      },
      _sum: { amount: true },
    });
    const total = tx.reduce((acc, r) => acc + Number(r._sum.amount || 0), 0);
    const income = total > 0 ? total : 0;
    const expenses = total < 0 ? Math.abs(total) : 0;
    return { month: q.month ?? `${range.from.getUTCFullYear()}-${String(range.from.getUTCMonth() + 1).padStart(2, '0')}`, income, expenses, net: income - expenses };
  }

  async createCategory(dto: CreateCategoryDto, userId: string) {
    return this.prisma.category.create({ data: { ...dto, userId } });
  }

  async createRule(dto: CreateRuleDto, userId: string) {
    return this.prisma.rule.create({ data: { ...dto, userId } });
  }
}

function getMonthRange(month?: string) {
  const now = new Date();
  const [y, m] = month ? month.split('-').map((n) => parseInt(n, 10)) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const from = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
  const to = new Date(Date.UTC(y, m, 0, 23, 59, 59));
  return { from, to };
}
