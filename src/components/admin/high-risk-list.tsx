import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

type Row = { pseudoId: string; department: string | null; stressLevel: number };

export function HighRiskList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="font-display text-2xl text-brand-ink">No one is in the high-risk band.</p>
        <p className="mt-2 text-brand-ink-soft">Keep the wellness habits flowing.</p>
      </Card>
    );
  }
  return (
    <ul className="space-y-3">
      {rows.map(r => (
        <li key={r.pseudoId}>
          <Card className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-brand-ink">{r.pseudoId}</p>
              <p className="text-sm text-brand-ink-soft">{r.department ?? "—"} · stress {r.stressLevel}/5</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={r.stressLevel >= 5 ? "danger" : "outline"}>Level {r.stressLevel}</Badge>
              <Button variant="secondary" size="sm" className="gap-1">
                <MessageSquare className="h-4 w-4" strokeWidth={1.5} /> Reach out to {r.department ?? "team"}
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
