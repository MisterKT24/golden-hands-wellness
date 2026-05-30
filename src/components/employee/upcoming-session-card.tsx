import Link from "next/link";
import { CalendarClock, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { formatSessionDate, formatSlotTime, formatDuration } from "@/lib/format";

type Props = {
  next: {
    scheduledAt: Date;
    durationMin: number;
    therapist: { name: string; avatarUrl: string };
  } | null;
};

export function UpcomingSessionCard({ next }: Props) {
  if (!next) {
    return (
      <Card className="p-7">
        <p className="text-eyebrow text-brand-ink-soft inline-flex items-center gap-1">
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> Upcoming
        </p>
        <p className="font-display text-xl text-brand-ink mt-3">Nothing booked yet.</p>
        <p className="text-sm text-brand-ink-soft mt-2">A 30-minute reset later this week could land well.</p>
        <Button asChild variant="secondary" className="mt-5 w-full">
          <Link href="/book">Book a Massage <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </Card>
    );
  }
  return (
    <Card className="p-7">
      <p className="text-eyebrow text-brand-ink-soft inline-flex items-center gap-1">
        <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.5} /> Upcoming session
      </p>
      <p className="font-display text-xl text-brand-ink mt-3">{formatSessionDate(next.scheduledAt)} · {formatSlotTime(next.scheduledAt)}</p>
      <div className="mt-4 flex items-center gap-3">
        <Avatar src={next.therapist.avatarUrl} name={next.therapist.name} size={40} />
        <div>
          <p className="text-sm font-medium text-brand-ink">{next.therapist.name}</p>
          <p className="text-xs text-brand-ink-soft">{formatDuration(next.durationMin)} · at your office</p>
        </div>
      </div>
      <Button asChild variant="secondary" className="mt-5 w-full">
        <Link href="/sessions">View details</Link>
      </Button>
    </Card>
  );
}
