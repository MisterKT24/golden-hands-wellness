"use client";
import { cn } from "@/lib/cn";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS    = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function DatePicker({
  value, onChange,
}: { value: Date | null; onChange: (d: Date) => void }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i);
    return d;
  });
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
      {days.map(d => {
        const dow = d.getDay();
        const isWeekend = dow === 0 || dow === 6;
        const selected = value && d.toDateString() === value.toDateString();
        return (
          <button
            key={d.toISOString()}
            type="button"
            disabled={isWeekend}
            onClick={() => onChange(d)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[64px] h-20 px-3 rounded-2xl border transition",
              selected
                ? "bg-brand-ink text-white border-brand-ink"
                : isWeekend
                  ? "border-surface-border text-brand-ink-soft/40 cursor-not-allowed"
                  : "border-surface-border hover:bg-surface-sunken text-brand-ink",
            )}
          >
            <span className="text-[11px] uppercase tracking-wide">{DAY_NAMES[dow]}</span>
            <span className="font-display text-2xl mt-1">{d.getDate()}</span>
            <span className="text-[10px] opacity-70">{MONTHS[d.getMonth()]}</span>
          </button>
        );
      })}
    </div>
  );
}
