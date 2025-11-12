"use client";

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { KpiCard } from '../../components/kpi-card';
import { Money } from '../../components/money';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../stores/auth';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function DashboardPage() {
  const token = useAuth((s) => s.token);
  const [summary, setSummary] = useState<{ income: number; expenses: number; net: number } | null>(null);
  const [series, setSeries] = useState<{ date: string; value: number }[]>([]);

  useEffect(() => {
    if (!token) return;
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    apiFetch<{ income: number; expenses: number; net: number }>(`/budget/summary?month=${ym}`, {}, token).then(setSummary).catch(() => {});
    const from = new Date();
    from.setMonth(from.getMonth() - 6);
    apiFetch<{ series: { date: string; value: number }[] }>(`/portfolio/valuation?from=${from.toISOString()}`, {}, token)
      .then((r) => setSeries(r.series || []))
      .catch(() => {});
  }, [token]);

  const cashflow = useMemo(() => {
    // simple mock from summary
    const arr = [] as { name: string; income: number; expense: number }[];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(now.getMonth() - i);
      arr.push({ name: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, income: summary?.income ? summary.income / 6 : 0, expense: summary?.expenses ? summary.expenses / 6 : 0 });
    }
    return arr;
  }, [summary]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <KpiCard title="Przychody (m-c)" value={<Money amount={summary?.income ?? 0} currency="PLN" />} />
        <KpiCard title="Wydatki (m-c)" value={<Money amount={-(summary?.expenses ?? 0)} currency="PLN" />} />
        <KpiCard title="Saldo (m-c)" value={<Money amount={summary?.net ?? 0} currency="PLN" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cashflow (6 m-cy)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashflow}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="income" stroke="#16a34a" />
                <Line type="monotone" dataKey="expense" stroke="#dc2626" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Wartość portfela (6 m-cy)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#2563eb" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trans">
        <TabsList>
          <TabsTrigger value="trans">Transakcje</TabsTrigger>
          <TabsTrigger value="portfolio">Portfel</TabsTrigger>
        </TabsList>
        <TabsContent value="trans">
          <div className="text-sm text-muted-foreground">Przejdź do zakładki Transakcje, aby zobaczyć szczegóły.</div>
        </TabsContent>
        <TabsContent value="portfolio">
          <div className="text-sm text-muted-foreground">Przejdź do zakładki Portfel, aby zarządzać pozycjami.</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
