"use client";
import { cn } from "@/lib/cn";

export type Slot = { time: string; availableCount: number };

export function SlotGrid({
  slots, value, onChange, loading,
}: {
  slots: Slot[];
  value: string | null;
  onChange: (time: string) => void;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-surface-sunken animate-shimmer bg-gradient-to-r from-surface-sunken via-surface-raised to-surface-sunken bg-[length:200%_100%]" />
        ))}
      </div>
    );
  }
  if (slots.length === 0) {
    return (
      <p className="text-sm text-brand-ink-soft text-center py-10">No slots available on this day.</p>
    );
  }
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map(s => {
        const free = s.availableCount > 0;
        const active = value === s.time;
        return (
          <button
            key={s.time}
            type="button"
            disabled={!free}
            onClick={() => onChange(s.time)}
            className={cn(
              "h-12 rounded-xl border text-sm font-medium transition",
              active
                ? "bg-brand-ink text-white border-brand-ink"
                : free
                  ? "border-surface-border bg-brand-lavender/10 text-brand-ink hover:bg-brand-lavender/20"
                  : "border-transparent bg-status-danger/10 text-status-danger/70 cursor-not-allowed line-through",
            )}
          >
            {s.time}
          </button>
        );
      })}
    </div>
  );
}
