import { Card } from "@/components/ui/card";
import { Flame } from "lucide-react";

export function WellnessStreakCard({ days }: { days: number }) {
  return (
    <Card className="p-7">
      <div className="flex items-center justify-between">
        <p className="text-eyebrow text-brand-ink-soft">Streak</p>
        <Flame className="h-5 w-5 text-brand-gold-ink" strokeWidth={1.5} />
      </div>
      <p className="font-display text-display-hero text-brand-ink leading-none mt-2">{days}</p>
      <p className="mt-2 text-sm text-brand-ink-soft">{days === 1 ? "day" : "days"} of self-care.</p>
      <div className="mt-5 flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full ${i < Math.min(7, days) ? "bg-brand-gold" : "bg-surface-sunken"}`}
          />
        ))}
      </div>
    </Card>
  );
}
