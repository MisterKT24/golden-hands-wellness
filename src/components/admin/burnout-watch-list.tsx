import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

type Row = { pseudoId: string; department: string | null; stressLevel: number };

export function BurnoutWatchList({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-1">
        <p className="text-eyebrow text-brand-ink-soft">Burnout watch</p>
        <AlertTriangle className="h-4 w-4 text-status-danger" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-xl text-brand-ink">Top 5 elevated</h3>
      <p className="mt-2 text-xs text-brand-ink-soft">Anonymized. No names ever appear here.</p>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-brand-ink-soft">No one over level 3 right now. Nice.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map(r => (
            <li key={r.pseudoId} className="flex items-center justify-between text-sm">
              <span className="text-brand-ink-soft">{r.pseudoId} · {r.department ?? "—"}</span>
              <Badge variant={r.stressLevel >= 5 ? "danger" : "outline"}>Level {r.stressLevel}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
