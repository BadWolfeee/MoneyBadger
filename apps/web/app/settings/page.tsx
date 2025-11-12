"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { FileDropzone } from '../../components/file-dropzone';
import { useAuth } from '../../stores/auth';
import { apiFetch, API_URL } from '../../lib/api';

export default function SettingsPage() {
  const token = useAuth((s) => s.token);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [name, setName] = useState('Konto oszczędnościowe');
  const [type, setType] = useState('SAVINGS');
  const [currency, setCurrency] = useState('PLN');
  const [institutionId, setInstitutionId] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [mapping, setMapping] = useState('{"date":"Data","amount":"Kwota","currency":"Waluta","description":"Opis","counterparty":"Kontrahent"}');

  useEffect(() => {
    if (!token) return;
    apiFetch<any[]>(`/accounts`, {}, token).then(setAccounts);
  }, [token]);

  const createAccount = async () => {
    await apiFetch(`/accounts`, { method: 'POST', body: JSON.stringify({ name, type, currency, institutionId: institutionId || undefined }) }, token || undefined);
    alert('Utworzono konto');
  };

  const uploadCsv = async (file: File) => {
    if (!selectedAccountId) return alert('Wybierz konto docelowe');
    const form = new FormData();
    form.append('file', file);
    form.append('accountId', selectedAccountId);
    if (mapping) form.append('mapping', mapping);
    const res = await fetch(`${API_URL}/imports/csv`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const json = await res.json();
    alert(`Zaimportowano: ${json.inserted} / ${json.total}, skategoryzowano: ${json.categorized}`);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Ustawienia</h1>

      <Card>
        <CardHeader>
          <CardTitle>Konta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-4">
            <Input placeholder="Nazwa" value={name} onChange={(e) => setName(e.target.value)} />
            <Input placeholder="Typ" value={type} onChange={(e) => setType(e.target.value)} />
            <Input placeholder="Waluta" value={currency} onChange={(e) => setCurrency(e.target.value)} />
            <Input placeholder="InstitutionId (opc.)" value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} />
          </div>
          <Button onClick={createAccount}>Dodaj konto</Button>
          <div className="text-sm text-muted-foreground">Istniejące konta: {accounts.map((a) => a.name).join(', ')}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import CSV</CardTitle>
          </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Docelowe konto</div>
              <Input placeholder="AccountId" value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Mapping (JSON dla generycznego CSV)</div>
              <Input value={mapping} onChange={(e) => setMapping(e.target.value)} />
            </div>
          </div>
          <FileDropzone accept=".csv" onFile={uploadCsv} />
          <div className="text-xs text-muted-foreground">Alior CSV jest rozpoznawany automatycznie po nagłówkach.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integracje (PSD2)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Wkrótce…</div>
        </CardContent>
      </Card>
    </div>
  );
}
