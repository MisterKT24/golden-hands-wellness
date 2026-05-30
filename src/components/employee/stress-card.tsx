import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoodCheckIn } from "./mood-check-in";
import { StressMeter } from "./stress-meter";

const LABELS = ["", "Calm", "Steady", "Pressed", "Tired", "Stressed"];

export function StressCard({ stressLevel }: { stressLevel: number }) {
  return (
    <Card className="p-8 md:col-span-2 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-brand-lavender/20 blur-3xl pointer-events-none" />
      <div className="relative grid md:grid-cols-2 gap-8 items-stretch">
        <div>
          <p className="text-eyebrow text-brand-lavender-ink">Today&apos;s level</p>
          <p className="font-display text-display-hero text-brand-ink leading-none mt-2">{stressLevel}<span className="text-2xl text-brand-ink-soft">/5</span></p>
          <Badge variant="lavender" className="mt-3">{LABELS[stressLevel] ?? "—"}</Badge>
          <div className="mt-5"><StressMeter level={stressLevel} /></div>
          <p className="mt-4 text-sm text-brand-ink-soft max-w-sm">
            Your stress level is taken from your latest mood check-in. Lower is calmer.
          </p>
        </div>
        <MoodCheckIn />
      </div>
    </Card>
  );
}
