import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export function StatCard({
  eyebrow, value, suffix, delta, accent = "default",
}: {
  eyebrow: string;
  value: string | number;
  suffix?: string;
  delta?: { value: string; tone: "up" | "down" | "flat" };
  accent?: "default" | "gold";
}) {
  return (
    <Card className={cn("p-7", accent === "gold" && "ring-2 ring-brand-gold/30 shadow-glow-gold")}>
      <p className="text-eyebrow text-brand-ink-soft">{eyebrow}</p>
      <p className="font-display text-display-card text-brand-ink mt-3">
        {value}{suffix && <span className="text-base text-brand-ink-soft ml-1">{suffix}</span>}
      </p>
      {delta && (
        <p className={cn(
          "mt-2 text-xs font-medium",
          delta.tone === "down" && "text-status-success",
          delta.tone === "up" && "text-status-danger",
          delta.tone === "flat" && "text-brand-ink-soft",
        )}>
          {delta.tone === "down" ? "↓" : delta.tone === "up" ? "↑" : "→"} {delta.value}
        </p>
      )}
    </Card>
  );
}
