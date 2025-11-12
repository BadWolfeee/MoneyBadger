import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TransactionsQueryDto } from './dto/transactions-query.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { BatchImportDto } from './dto/batch-import.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(q: TransactionsQueryDto, userId: string) {
    const where: any = { account: { userId } };
    if (q.from || q.to) {
      where.date = {};
      if (q.from) where.date.gte = new Date(q.from);
      if (q.to) where.date.lte = new Date(q.to);
    }
    if (q.categoryId) where.categoryId = q.categoryId;
    return this.prisma.transaction.findMany({ where, take: 100, orderBy: { date: 'desc' } });
  }

  async create(dto: CreateTransactionDto, userId: string) {
    // ensure account belongs to user
    const account = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
    if (!account) throw new Error('Account not found');
    return this.prisma.transaction.create({
      data: {
        accountId: dto.accountId,
        date: new Date(dto.date),
        amount: dto.amount,
        currency: dto.currency,
        description: dto.description,
        counterparty: dto.counterparty,
        categoryId: dto.categoryId,
        tags: dto.tags ?? [],
      },
    });
  }

  async importBatch(dto: BatchImportDto, userId: string) {
    // basic validation: filter rows by accounts of user
    const accountIds = [...new Set(dto.rows.map((r) => r.accountId))];
    const validAccounts = await this.prisma.account.findMany({ where: { id: { in: accountIds }, userId }, select: { id: true } });
    const validSet = new Set(validAccounts.map((a) => a.id));
    const data = dto.rows
      .filter((r) => validSet.has(r.accountId))
      .map((r) => ({
        accountId: r.accountId,
        date: new Date(r.date),
        amount: r.amount,
        currency: r.currency,
        description: r.description,
        counterparty: r.counterparty,
        categoryId: r.categoryId,
        tags: r.tags ?? [],
      }));
    if (data.length === 0) return { inserted: 0 };
    const res = await this.prisma.transaction.createMany({ data, skipDuplicates: true });
    return { inserted: res.count };
  }
}
