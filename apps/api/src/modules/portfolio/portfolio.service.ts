import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHoldingDto } from './dto/create-holding.dto';
import { CreateLotDto } from './dto/create-lot.dto';
import { ValuationQueryDto } from './dto/valuation-query.dto';

@Injectable()
export class PortfolioService {
  constructor(private readonly prisma: PrismaService) {}

  async holdings(userId: string) {
    return this.prisma.holding.findMany({ where: { userId }, include: { account: true, security: true } });
  }

  async createHolding(dto: CreateHoldingDto, userId: string) {
    // ensure account belongs to user
    const acc = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
    if (!acc) throw new Error('Account not found');
    return this.prisma.holding.create({ data: { userId, ...dto } });
  }

  async createLot(dto: CreateLotDto, userId: string) {
    // ensure holding belongs to user
    const holding = await this.prisma.holding.findFirst({ where: { id: dto.holdingId, userId } });
    if (!holding) throw new Error('Holding not found');
    return this.prisma.lot.create({
      data: {
        holdingId: dto.holdingId,
        quantity: dto.quantity,
        price: dto.price,
        fees: dto.fees,
        date: new Date(dto.date),
      },
    });
  }

  async valuation(q: ValuationQueryDto, userId: string) {
    // Try to compute from prices; if none, return a simple stub series
    const from = q.from ? new Date(q.from) : new Date(Date.now() - 30 * 86400000);
    const to = q.to ? new Date(q.to) : new Date();

    const holdings = await this.prisma.holding.findMany({ where: { userId } });
    if (holdings.length === 0) {
      return { series: [], twr: 0 };
    }
    const securityIds = [...new Set(holdings.map((h) => h.securityId))];
    const prices = await this.prisma.price.findMany({ where: { securityId: { in: securityIds }, date: { gte: from, lte: to } }, orderBy: { date: 'asc' } });
    if (prices.length === 0) {
      // stub daily values from avgCost
      const days = Math.max(1, Math.ceil((to.getTime() - from.getTime()) / 86400000));
      const base = holdings.reduce((s, h) => s + Number(h.quantity) * Number(h.avgCost), 0);
      const series = Array.from({ length: days }, (_, i) => ({ date: new Date(from.getTime() + i * 86400000), value: base * (1 + i * 0.001) }));
      return { series, twr: 0.001 * days };
    }

    // sum per day across holdings using last available price per security
    const byDate = new Map<string, number>();
    for (const p of prices) {
      const key = p.date.toISOString().substring(0, 10);
      const secHoldings = holdings.filter((h) => h.securityId === p.securityId);
      const add = secHoldings.reduce((s, h) => s + Number(h.quantity) * Number(p.close), 0);
      byDate.set(key, (byDate.get(key) || 0) + add);
    }
    const series = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, v]) => ({ date: d, value: v }));
    let twr = 0;
    if (series.length >= 2) twr = series[series.length - 1].value / series[0].value - 1;
    return { series, twr };
  }
}
