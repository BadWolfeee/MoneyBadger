"use client";

export function Money({ amount, currency = 'PLN' }: { amount: number; currency?: string }) {
  const nf = new Intl.NumberFormat('pl-PL', { style: 'currency', currency });
  const color = amount < 0 ? 'text-red-600' : 'text-foreground';
  return <span className={color}>{nf.format(amount)}</span>;
}

