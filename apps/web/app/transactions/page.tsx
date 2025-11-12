"use client";

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TBody, TD, TH, THead, TR } from '../../components/ui/table';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../stores/auth';

type Row = { id: string; date: string; description: string; amount: number; currency: string; categoryId?: string; accountId: string };

export default function TransactionsPage() {
  const token = useAuth((s) => s.token);
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function load() {
    const q = new URLSearchParams();
    if (from) q.set('from', new Date(from).toISOString());
    if (to) q.set('to', new Date(to).toISOString());
    if (categoryId) q.set('categoryId', categoryId);
    apiFetch<Row[]>(`/transactions?${q.toString()}`, {}, token || undefined).then(setRows).catch(() => {});
  }

  useEffect(() => {
    if (!token) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const allSelected = useMemo(() => rows.length > 0 && rows.every((r) => selected.has(r.id)), [rows, selected]);

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.id)));
  };

  const assignCategory = () => {
    // Backend batch update is not implemented; placeholder for now
    alert(`Przypisz kategorię '${categoryId}' dla ${selected.size} transakcji (UI demo)`);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Transakcje</h1>

      <Card>
        <CardHeader>
          <CardTitle>Filtry</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-5">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Od</div>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Do</div>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <div className="text-xs text-muted-foreground mb-1">Kategoria (ID)</div>
            <Input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="opcjonalnie" />
          </div>
          <div className="flex items-end">
            <Button onClick={load}>Zastosuj</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Transakcje</CardTitle>
          <div className="flex gap-2">
            <Input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="Kategoria (ID)" />
            <Button variant="secondary" onClick={assignCategory}>Przypisz kategorię</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <THead>
              <TR>
                <TH><input type="checkbox" checked={allSelected} onChange={toggleAll} /></TH>
                <TH>Data</TH>
                <TH>Opis</TH>
                <TH>Kwota</TH>
                <TH>Kategoria</TH>
              </TR>
            </THead>
            <TBody>
              {rows.map((r) => (
                <TR key={r.id}>
                  <TD><input type="checkbox" checked={selected.has(r.id)} onChange={(e) => {
                    const next = new Set(selected);
                    if (e.target.checked) next.add(r.id); else next.delete(r.id);
                    setSelected(next);
                  }} /></TD>
                  <TD>{new Date(r.date).toLocaleDateString()}</TD>
                  <TD>{r.description}</TD>
                  <TD>{r.amount}</TD>
                  <TD>{r.categoryId ?? '-'}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
