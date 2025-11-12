"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { BudgetCategoryRow } from '../../components/budget-category-row';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../stores/auth';

export default function BudgetPage() {
  const token = useAuth((s) => s.token);
  const [name, setName] = useState('Żywność');
  const [parentId, setParentId] = useState('');
  const [pattern, setPattern] = useState('Biedronka|Lidl');
  const [categoryId, setCategoryId] = useState('');

  const createCategory = async () => {
    await apiFetch('/budget/categories', { method: 'POST', body: JSON.stringify({ name, parentId: parentId || undefined }) }, token || undefined);
    alert('Utworzono kategorię');
  };
  const createRule = async () => {
    await apiFetch('/budget/rules', { method: 'POST', body: JSON.stringify({ pattern, categoryId }) }, token || undefined);
    alert('Utworzono regułę');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Budżet</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Kategorie / Koperty</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <BudgetCategoryRow name="Żywność" plan={1500} spent={1020} />
            <BudgetCategoryRow name="Transport" plan={600} spent={320} />
            <BudgetCategoryRow name="Rozrywka" plan={700} spent={450} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Dodaj kategorię</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa" />
            <Input value={parentId} onChange={(e) => setParentId(e.target.value)} placeholder="ParentId (opcjonalnie)" />
            <Button onClick={createCategory}>Utwórz</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Reguły kategoryzacji</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Regex" />
            <Input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="CategoryId" />
            <Button onClick={createRule}>Dodaj regułę</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
