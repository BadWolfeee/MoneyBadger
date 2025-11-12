"use client";

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { HoldingsTable, type HoldingRow } from '../../components/holdings-table';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../stores/auth';
import { apiFetch } from '../../lib/api';

export default function PortfolioPage() {
  const token = useAuth((s) => s.token);
  const [rows, setRows] = useState<HoldingRow[]>([]);
  const [accountId, setAccountId] = useState('');
  const [securityId, setSecurityId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [avgCost, setAvgCost] = useState('100');

  useEffect(() => {
    if (!token) return;
    apiFetch<any[]>(`/portfolio/holdings`, {}, token).then((list) => {
      const mapped: HoldingRow[] = list.map((h) => ({
        id: h.id,
        account: { name: h.account.name },
        security: { ticker: h.security.ticker, name: h.security.name, assetClass: h.security.assetClass, region: h.security.region },
        quantity: Number(h.quantity),
        avgCost: Number(h.avgCost),
      }));
      setRows(mapped);
    });
  }, [token]);

  const allocation = useMemo(() => {
    const total = rows.reduce((s, r) => s + r.quantity * r.avgCost, 0) || 1;
    const byClass = new Map<string, number>();
    rows.forEach((r) => {
      const k = r.security.assetClass || 'Unknown';
      byClass.set(k, (byClass.get(k) || 0) + r.quantity * r.avgCost);
    });
    return [...byClass.entries()].map(([k, v]) => ({ k, pct: Math.round((v / total) * 100) }));
  }, [rows]);

  const addHolding = async () => {
    await apiFetch('/portfolio/holdings', { method: 'POST', body: JSON.stringify({ accountId, securityId, quantity: Number(quantity), avgCost: Number(avgCost) }) }, token || undefined);
    alert('Dodano pozycję');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Portfel</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pozycje</CardTitle>
          </CardHeader>
          <CardContent>
            <HoldingsTable rows={rows} />
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alokacja</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
                {allocation.map((a) => (
                  <li key={a.k}>{a.k}: {a.pct}%</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Dodaj pozycję</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Input placeholder="AccountId" value={accountId} onChange={(e) => setAccountId(e.target.value)} />
              <Input placeholder="SecurityId" value={securityId} onChange={(e) => setSecurityId(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Ilość" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                <Input placeholder="Śr. koszt" value={avgCost} onChange={(e) => setAvgCost(e.target.value)} />
              </div>
              <Button onClick={addHolding}>Dodaj</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
