import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: 'demo@fin.test' } });
  let demo = existing;
  if (!existing) {
    demo = await prisma.user.create({
      data: { email: 'demo@fin.test', name: 'Demo User', password: await bcrypt.hash('demo123', 10) },
    });
  } else if (!existing.password.startsWith('$2')) {
    demo = await prisma.user.update({
      where: { id: existing.id },
      data: { password: await bcrypt.hash(existing.password, 10) },
    });
  }

  if (!demo) {
    throw new Error('Failed to create or load demo user');
  }

  const alior = await prisma.institution.upsert({
    where: { id: 'alior-demo' },
    update: {},
    create: { id: 'alior-demo', name: 'Alior Bank', type: 'BANK' },
  });

  const broker = await prisma.institution.upsert({
    where: { id: 'broker-demo' },
    update: {},
    create: { id: 'broker-demo', name: 'Broker X', type: 'BROKER' },
  });

  const ppkProvider = await prisma.institution.upsert({
    where: { id: 'ppk-demo' },
    update: {},
    create: { id: 'ppk-demo', name: 'PPK Provider', type: 'PPK' },
  });

  const checking = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: alior.id,
      type: 'CHECKING',
      name: 'Alior ROR',
      currency: 'PLN',
    },
  });

  const savings = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: alior.id,
      type: 'SAVINGS',
      name: 'Alior Konto Oszczędnościowe',
      currency: 'PLN',
    },
  });

  const term = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: alior.id,
      type: 'TERM_DEPOSIT',
      name: 'Lokata 6M',
      currency: 'PLN',
    },
  });

  const ike = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: broker.id,
      type: 'BROKERAGE_IKE',
      name: 'IKE – Broker X',
      currency: 'PLN',
    },
  });

  const ikze = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: broker.id,
      type: 'BROKERAGE_IKZE',
      name: 'IKZE – Broker X',
      currency: 'PLN',
    },
  });

  const ppk = await prisma.account.create({
    data: {
      userId: demo.id,
      institutionId: ppkProvider.id,
      type: 'PPK',
      name: 'PPK',
      currency: 'PLN',
    },
  });

  // Income streams
  await prisma.incomeStream.createMany({
    data: [
      { userId: demo.id, name: 'Pensja', amount: 8500.0, currency: 'PLN', frequency: 'MONTHLY', nextDate: new Date() },
      { userId: demo.id, name: 'Freelance', amount: 1500.0, currency: 'PLN', frequency: 'IRREGULAR', nextDate: new Date() },
      { userId: demo.id, name: 'Najem', amount: 2200.0, currency: 'PLN', frequency: 'MONTHLY', nextDate: new Date() },
    ],
    skipDuplicates: true,
  });

  // Two ETF securities
  const vusa = await prisma.security.upsert({
    where: { ticker_mic: { ticker: 'VUSA', mic: 'LSE' } },
    update: {},
    create: {
      ticker: 'VUSA',
      name: 'Vanguard S&P 500 UCITS',
      mic: 'LSE',
      currency: 'USD',
      assetClass: 'EQUITY',
      region: 'US',
    },
  });

  const vwce = await prisma.security.upsert({
    where: { ticker_mic: { ticker: 'VWCE', mic: 'XETRA' } },
    update: {},
    create: {
      ticker: 'VWCE',
      name: 'Vanguard FTSE All-World UCITS',
      mic: 'XETRA',
      currency: 'EUR',
      assetClass: 'EQUITY',
      region: 'World',
    },
  });

  // Holdings on IKE/IKZE/PPK
  await prisma.holding.createMany({
    data: [
      { userId: demo.id, accountId: ike.id, securityId: vusa.id, quantity: 10.25, avgCost: 85.12 },
      { userId: demo.id, accountId: ikze.id, securityId: vwce.id, quantity: 5.5, avgCost: 95.4 },
      { userId: demo.id, accountId: ppk.id, securityId: vwce.id, quantity: 12.0, avgCost: 100.0 },
    ],
    skipDuplicates: true,
  });

  // Example balances for banking accounts
  await prisma.balance.createMany({
    data: [
      { accountId: checking.id, date: new Date(), amount: 18250.0 },
      { accountId: savings.id, date: new Date(), amount: 42000.0 },
      { accountId: term.id, date: new Date(), amount: 10000.0 },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
