import { cn } from "@/lib/cn";

const COLORS = ["bg-mood-great", "bg-mood-good", "bg-mood-ok", "bg-mood-tired", "bg-mood-stressed"];

export function StressMeter({ level }: { level: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  return (
    <div className="flex items-center gap-1.5 w-full">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={cn(
            "h-2.5 flex-1 rounded-full transition",
            i <= clamped ? COLORS[i - 1] : "bg-surface-sunken",
          )}
        />
      ))}
    </div>
  );
}
