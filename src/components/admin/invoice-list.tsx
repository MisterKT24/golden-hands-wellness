import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMad } from "@/lib/format";

type Row = { id: string; period: string; amountMad: number; status: "PAID" | "PENDING"; issuedAt: string };

export function InvoiceList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return <Card className="p-8 text-center text-brand-ink-soft">No invoices yet.</Card>;
  }
  return (
    <Card className="p-2">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-eyebrow text-brand-ink-soft">
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Period</th>
            <th className="px-4 py-3">Issued</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className="border-t border-surface-border">
              <td className="px-4 py-3 font-medium text-brand-ink">{r.id}</td>
              <td className="px-4 py-3 text-brand-ink-soft">{r.period}</td>
              <td className="px-4 py-3 text-brand-ink-soft">{r.issuedAt}</td>
              <td className="px-4 py-3 text-brand-ink">{formatMad(r.amountMad)}</td>
              <td className="px-4 py-3 text-right">
                <Badge variant={r.status === "PAID" ? "success" : "outline"} className="mr-2">{r.status.toLowerCase()}</Badge>
                <Button variant="ghost" size="sm" className="gap-1"><Download className="h-3.5 w-3.5" strokeWidth={1.5} /> PDF</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
