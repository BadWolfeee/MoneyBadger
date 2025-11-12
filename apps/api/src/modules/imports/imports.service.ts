import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { parse } from 'csv-parse/sync';

@Injectable()
export class ImportsService {
  constructor(private readonly prisma: PrismaService) {}

  health() {
    return { ok: true };
  }

  async importCsvFile(
    params: { file: Express.Multer.File; accountId: string; mapping?: any },
    userId: string,
  ) {
    const { file, accountId, mapping } = params;
    // ensure account belongs to user
    const account = await this.prisma.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new Error('Account not found');

    const txt = file.buffer.toString('utf8');
    const records: any[] = parse(txt, {
      columns: true,
      skip_empty_lines: true,
      delimiter: txt.includes(';') ? ';' : ',',
      bom: true,
      trim: true,
    });

    if (!records || records.length === 0) return { inserted: 0, total: 0, categorized: 0, sum: 0 };

    const headers = Object.keys(records[0]);
    const isAlior = detectAlior(headers);

    const rules = await this.prisma.rule.findMany({ where: { userId }, orderBy: { priority: 'desc' } });

    type TxRowBase = {
      date: string;
      description: string;
      amount: number;
      currency: string;
      counterparty?: string;
      tags: string[];
      categoryId?: string;
    };
    type MappedRow = TxRowBase & { accountId: string };

    const baseRows: TxRowBase[] = isAlior ? mapAlior(records) : mapGeneric(records, mapping);
    const mapped: MappedRow[] = baseRows.map((r) => ({ ...r, accountId }));

    let categorized = 0;
    let sum = 0;
    for (const r of mapped) {
      sum += Number(r.amount);
      const found = rules.find((rule) => {
        try {
          const re = new RegExp(rule.pattern, 'i');
          return re.test(r.description || '') || re.test(r.counterparty || '');
        } catch {
          return false;
        }
      });
      if (found) {
        r.categoryId = found.categoryId;
        categorized++;
      }
    }

    const res = await this.prisma.transaction.createMany({ data: mapped, skipDuplicates: true });
    return { inserted: res.count, total: mapped.length, categorized, uncategorized: mapped.length - categorized, sum };
  }
}

function detectAlior(headers: string[]) {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  const needed = ['data operacji', 'opis', 'kwota', 'waluta', 'saldo po operacji', 'kontrahent'];
  return needed.every((n) => normalized.includes(n));
}

function mapAlior(rows: any[]): {
  date: string;
  description: string;
  amount: number;
  currency: string;
  counterparty?: string;
  tags: string[];
  categoryId?: string;
}[] {
  return rows.map((row) => ({
    date: toIsoDate(row['Data operacji'] || row['data operacji']),
    description: row['Opis'] || row['opis'] || '',
    amount: toNumber(row['Kwota'] || row['kwota']),
    currency: (row['Waluta'] || row['waluta'] || 'PLN').toString(),
    counterparty: row['Kontrahent'] || row['kontrahent'] || undefined,
    tags: [],
  }));
}

function mapGeneric(
  rows: any[],
  mapping?: any,
): {
  date: string;
  description: string;
  amount: number;
  currency: string;
  counterparty?: string;
  tags: string[];
  categoryId?: string;
}[] {
  if (!mapping) throw new Error('Generic CSV requires mapping');
  const dateKey = mapping.date;
  const amountKey = mapping.amount;
  const currencyKey = mapping.currency;
  const descKey = mapping.description;
  const counterpartyKey = mapping.counterparty;
  return rows.map((row) => ({
    date: toIsoDate(row[dateKey]),
    description: row[descKey] || '',
    amount: toNumber(row[amountKey]),
    currency: (currencyKey ? row[currencyKey] : 'PLN') || 'PLN',
    counterparty: counterpartyKey ? row[counterpartyKey] : undefined,
    tags: [],
  }));
}

function toIsoDate(value: any): string {
  if (!value) return new Date().toISOString();
  // handle formats like DD.MM.YYYY or YYYY-MM-DD
  const s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + 'T00:00:00Z').toISOString();
  if (/^\d{2}[./-]\d{2}[./-]\d{4}$/.test(s)) {
    const [d, m, y] = s.split(/[./-]/).map((n) => parseInt(n, 10));
    return new Date(Date.UTC(y, m - 1, d)).toISOString();
  }
  const dt = new Date(s);
  return isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString();
}

function toNumber(v: any): number {
  if (typeof v === 'number') return v;
  const s = String(v ?? '0')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
