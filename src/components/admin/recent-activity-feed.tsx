import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

type Row = {
  id: string;
  scheduledAt: Date;
  durationMin: number;
  priceMad: number;
  status: string;
  therapistName: string;
  department: string | null;
};

export function RecentActivityFeed({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Recent</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Activity feed</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-brand-ink-soft">No bookings yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(r => (
            <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
              <div>
                <p className="text-brand-ink font-medium">{r.department ?? "—"} · {r.therapistName}</p>
                <p className="text-xs text-brand-ink-soft">{formatSessionDate(new Date(r.scheduledAt))} · {formatSlotTime(new Date(r.scheduledAt))} · {formatDuration(r.durationMin)} · {formatMad(r.priceMad)}</p>
              </div>
              {r.status !== "CONFIRMED" && (
                <Badge variant={r.status === "COMPLETED" ? "success" : r.status === "CANCELLED" ? "danger" : "outline"}>
                  {r.status.toLowerCase()}
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
