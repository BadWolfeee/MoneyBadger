import { Table, TBody, TD, TH, THead, TR } from './ui/table';
import { Money } from './money';

export type HoldingRow = {
  id: string;
  account: { name: string };
  security: { ticker: string; name: string; assetClass?: string; region?: string };
  quantity: number;
  avgCost: number;
};

export function HoldingsTable({ rows }: { rows: HoldingRow[] }) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Konto</TH>
          <TH>Ticker</TH>
          <TH>Nazwa</TH>
          <TH>Ilość</TH>
          <TH>Śr. koszt</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((r) => (
          <TR key={r.id}>
            <TD>{r.account.name}</TD>
            <TD>{r.security.ticker}</TD>
            <TD>{r.security.name}</TD>
            <TD>{r.quantity}</TD>
            <TD>
              <Money amount={r.avgCost} currency="PLN" />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

