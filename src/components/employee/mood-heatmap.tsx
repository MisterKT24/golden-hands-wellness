import type { MoodEntry } from "@prisma/client";
import { cn } from "@/lib/cn";

const MOOD_COLORS: Record<string, string> = {
  GREAT:    "bg-mood-great",
  GOOD:     "bg-mood-good",
  OK:       "bg-mood-ok",
  TIRED:    "bg-mood-tired",
  STRESSED: "bg-mood-stressed",
};

export function MoodHeatmap({ entries, days = 30 }: { entries: MoodEntry[]; days?: number }) {
  const byDay = new Map<string, MoodEntry>();
  for (const e of entries) {
    const key = new Date(e.createdAt).toISOString().slice(0, 10);
    const existing = byDay.get(key);
    if (!existing || new Date(e.createdAt) > new Date(existing.createdAt)) byDay.set(key, e);
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cells: Array<{ key: string; entry?: MoodEntry; weekday: number }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    cells.push({ key, entry: byDay.get(key), weekday: d.getDay() });
  }

  return (
    <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5">
      {cells.map(c => (
        <div
          key={c.key}
          title={c.entry ? `${c.key} — ${c.entry.mood}` : `${c.key} — no entry`}
          className={cn(
            "aspect-square rounded-md",
            c.entry ? MOOD_COLORS[c.entry.mood] : "bg-surface-sunken",
          )}
        />
      ))}
    </div>
  );
}
