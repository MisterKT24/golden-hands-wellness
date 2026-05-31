import { Card } from "@/components/ui/card";
import { CalendarClock, Clock, MapPin, Sparkles, User as UserIcon } from "lucide-react";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

export type WizardState = {
  officeAddress: string;
  durationMin: 30 | 60 | null;
  scheduledAt: Date | null;
  therapist: { id: string; name: string; avatarUrl: string } | null;
};

export function BookingSummaryChip({ state }: { state: WizardState }) {
  const priceMad = state.durationMin === 30 ? 180 : state.durationMin === 60 ? 300 : null;
  return (
    <Card className="p-6 sticky top-24 hidden lg:block">
      <p className="text-eyebrow text-brand-ink-soft mb-4">Your booking</p>
      <ul className="space-y-3 text-sm">
        <Row icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />} label="Office" value={state.officeAddress} />
        <Row icon={<Clock className="h-4 w-4" strokeWidth={1.5} />} label="Duration" value={state.durationMin ? formatDuration(state.durationMin) : "—"} />
        <Row icon={<CalendarClock className="h-4 w-4" strokeWidth={1.5} />} label="When" value={state.scheduledAt ? `${formatSessionDate(state.scheduledAt)} · ${formatSlotTime(state.scheduledAt)}` : "—"} />
        <Row icon={<UserIcon className="h-4 w-4" strokeWidth={1.5} />} label="Therapist" value={state.therapist?.name ?? "—"} />
        <Row icon={<Sparkles className="h-4 w-4 text-brand-gold-ink" strokeWidth={1.5} />} label="Total" value={priceMad ? formatMad(priceMad) : "—"} bold />
      </ul>
    </Card>
  );
}

function Row({ icon, label, value, bold = false }: { icon: React.ReactNode; label: string; value: string; bold?: boolean }) {
  return (
    <li className="flex items-center gap-3">
      <span className="text-brand-ink-soft">{icon}</span>
      <span className="text-brand-ink-soft flex-1">{label}</span>
      <span className={bold ? "font-semibold text-brand-ink" : "text-brand-ink"}>{value}</span>
    </li>
  );
}
