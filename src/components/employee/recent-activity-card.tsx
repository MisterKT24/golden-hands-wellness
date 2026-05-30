import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { formatSessionDate, formatDuration } from "@/lib/format";
import type { Booking, Therapist } from "@prisma/client";

type Row = Booking & { therapist: Pick<Therapist, "name" | "avatarUrl" | "rating"> };

export function RecentActivityCard({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Recent</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Your sessions</h3>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-brand-ink-soft">You haven&apos;t booked a massage yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(r => (
            <li key={r.id} className="flex items-center gap-3">
              <Avatar src={r.therapist.avatarUrl} name={r.therapist.name} size={32} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand-ink truncate">{r.therapist.name}</p>
                <p className="text-xs text-brand-ink-soft">{formatSessionDate(r.scheduledAt)} · {formatDuration(r.durationMin)}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-brand-gold-ink">
                <Star className="h-3 w-3 fill-current" /> {r.therapist.rating}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
