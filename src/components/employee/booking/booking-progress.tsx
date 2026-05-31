import { cn } from "@/lib/cn";

const LABELS = ["Your office", "How long?", "When?", "Confirm"];

export function BookingProgress({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-eyebrow text-brand-ink-soft">Step {step} / 4</p>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map(i => (
          <span
            key={i}
            className={cn(
              "h-2 w-2 rounded-full transition",
              i <= step ? "bg-brand-lavender" : "bg-surface-sunken",
            )}
          />
        ))}
      </div>
      <p className="text-sm text-brand-ink-soft">{LABELS[step - 1]}</p>
    </div>
  );
}
