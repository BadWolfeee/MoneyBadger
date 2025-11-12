import { Progress } from './ui/progress';
import { Money } from './money';

export function BudgetCategoryRow({
  name,
  plan,
  spent,
}: {
  name: string;
  plan: number;
  spent: number;
}) {
  const pct = Math.min(100, Math.max(0, plan > 0 ? (spent / plan) * 100 : 0));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span>{name}</span>
        <span>
          <Money amount={spent} currency="PLN" /> / <Money amount={plan} currency="PLN" />
        </span>
      </div>
      <Progress value={pct} />
    </div>
  );
}

