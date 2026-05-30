"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarClock, MapPin, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiPatch } from "@/lib/api-client";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type SessionRow = {
  id: string;
  scheduledAt: string;
  durationMin: number;
  priceMad: number;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
  therapist: { id: string; name: string; avatarUrl: string; rating: number };
};

export function SessionList({
  variant, sessions,
}: { variant: "upcoming" | "past"; sessions: SessionRow[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (sessions.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-2xl text-brand-ink">
          {variant === "upcoming" ? "Nothing booked yet." : "No past sessions yet."}
        </p>
        <p className="mt-2 text-brand-ink-soft">
          {variant === "upcoming"
            ? "Book a 30-minute reset for later this week."
            : "Your finished sessions will show here."}
        </p>
        {variant === "upcoming" && (
          <Button asChild className="mt-6"><Link href="/book">Book a Massage</Link></Button>
        )}
      </Card>
    );
  }

  async function cancel(id: string) {
    setCancellingId(id);
    try {
      await apiPatch(`/api/sessions/${id}`, { action: "cancel" });
      startTransition(() => router.refresh());
    } finally { setCancellingId(null); }
  }

  return (
    <ul className="space-y-3">
      {sessions.map(s => {
        const date = new Date(s.scheduledAt);
        return (
          <li key={s.id}>
            <Card className="p-5 flex flex-wrap items-center gap-4">
              <Avatar src={s.therapist.avatarUrl} name={s.therapist.name} size={48} />
              <div className="flex-1 min-w-[12rem]">
                <p className="font-semibold text-brand-ink">{s.therapist.name}</p>
                <p className="text-sm text-brand-ink-soft flex items-center gap-3 mt-0.5">
                  <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> {formatSessionDate(date)} · {formatSlotTime(date)}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> Office</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-brand-ink">{formatDuration(s.durationMin)} · {formatMad(s.priceMad)}</p>
                {s.status === "CANCELLED" && <Badge variant="danger" className="mt-1">Cancelled</Badge>}
                {s.status === "COMPLETED" && (
                  <span className="inline-flex items-center gap-1 text-xs text-brand-ink-soft mt-1">
                    <Star className="h-3.5 w-3.5 text-brand-gold-ink fill-current" /> {s.therapist.rating}
                  </span>
                )}
              </div>
              {variant === "upcoming" && s.status === "CONFIRMED" && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button asChild variant="secondary" size="sm"><Link href="/book">Reschedule</Link></Button>
                  <Button
                    variant="ghost" size="sm"
                    onClick={() => cancel(s.id)}
                    disabled={cancellingId === s.id}
                  >
                    {cancellingId === s.id ? "Cancelling..." : "Cancel"}
                  </Button>
                </div>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
