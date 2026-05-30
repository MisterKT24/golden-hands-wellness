export type InsightEntry = {
  mood: string;
  stressLevel: number;
  createdAt: Date | string;
};

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDate(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d);
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function bestDayOfWeek(entries: InsightEntry[]): string | null {
  if (entries.length === 0) return null;
  const sums = new Array(7).fill(0);
  const counts = new Array(7).fill(0);
  for (const e of entries) {
    const wd = toDate(e.createdAt).getDay();
    sums[wd] += e.stressLevel;
    counts[wd] += 1;
  }
  let bestIdx = -1;
  let bestAvg = Infinity;
  for (let i = 0; i < 7; i++) {
    if (counts[i] === 0) continue;
    const avg = sums[i] / counts[i];
    if (avg < bestAvg) { bestAvg = avg; bestIdx = i; }
  }
  return bestIdx === -1 ? null : WEEKDAYS[bestIdx];
}

export function averageStress(entries: InsightEntry[]): number | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((a, e) => a + e.stressLevel, 0);
  return Math.round((total / entries.length) * 10) / 10;
}

export function currentStreakDays(entries: InsightEntry[]): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map(e => startOfDay(toDate(e.createdAt)).getTime()));
  let streak = 0;
  const today = startOfDay(new Date());
  const cursor = new Date(today);
  if (!days.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.getTime())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
