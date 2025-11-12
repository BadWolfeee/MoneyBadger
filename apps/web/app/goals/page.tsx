import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';

export default function GoalsPage() {
  const goals = [
    { name: 'Poduszka finansowa', value: 60 },
    { name: 'Wakacje 2026', value: 25 },
    { name: 'Nowy komputer', value: 40 },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Cele</h1>
      <div className="space-y-4">
        {goals.map((g) => (
          <Card key={g.name}>
            <CardHeader>
              <CardTitle>{g.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={g.value} />
              <div className="text-sm text-muted-foreground mt-2">{g.value}%</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
