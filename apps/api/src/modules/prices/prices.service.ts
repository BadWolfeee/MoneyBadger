import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PricesService {
  constructor(private readonly prisma: PrismaService) {}

  async latest() {
    return this.prisma.price.findMany({ take: 20, orderBy: { date: 'desc' } });
  }

  async fetchEod(tickers: string[]) {
    if (!tickers || tickers.length === 0) return { inserted: 0 };
    // Find securities by ticker
    const secs = await this.prisma.security.findMany({ where: { ticker: { in: tickers } } });
    const map = new Map(secs.map((s) => [s.ticker, s.id] as const));
    const day = new Date();
    day.setUTCHours(0, 0, 0, 0);
    const data = tickers
      .filter((t) => map.has(t))
      .map((t, i) => ({ securityId: map.get(t)!, date: day, close: 100 + i * 5, source: 'stub' }));
    const res = await this.prisma.price.createMany({ data, skipDuplicates: true });
    return { inserted: res.count };
  }
}
