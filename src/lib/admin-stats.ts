export type MinimalUser = {
  id: string;
  name: string;
  department: string | null;
  stressLevel: number;
  role: "EMPLOYEE" | "ADMIN";
};

export type MinimalBooking = {
  id: string;
  scheduledAt: Date;
  durationMin: 30 | 60;
  priceMad: 180 | 300;
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
  userDepartment: string | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function inSameMonth(a: Date, b: Date): boolean {
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/* eslint-disable @typescript-eslint/no-unused-vars -- _bookings/_windowDays preserved for the documented signature and to match the test invocations */
export function countActiveEmployees(
  users: MinimalUser[],
  _bookings: MinimalBooking[],
  activeUserIds: Set<string>,
  _windowDays: number,
): number {
  return users.filter(u => u.role === "EMPLOYEE" && activeUserIds.has(u.id)).length;
}
/* eslint-enable @typescript-eslint/no-unused-vars */

export function sessionsThisMonth(bookings: MinimalBooking[], now: Date): number {
  return bookings.filter(b =>
    b.status !== "CANCELLED" && inSameMonth(b.scheduledAt, now),
  ).length;
}

export function averageTeamStress(users: MinimalUser[]): number | null {
  const employees = users.filter(u => u.role === "EMPLOYEE");
  if (employees.length === 0) return null;
  const total = employees.reduce((a, u) => a + u.stressLevel, 0);
  return Math.round((total / employees.length) * 10) / 10;
}

export function budgetUsedMad(bookings: MinimalBooking[], now: Date): number {
  return bookings
    .filter(b => b.status !== "CANCELLED" && inSameMonth(b.scheduledAt, now))
    .reduce((sum, b) => sum + b.priceMad, 0);
}

export type EngagementPoint = { date: string; sessions: number };

export function engagementSeries(bookings: MinimalBooking[], windowDays: number): EngagementPoint[] {
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const counts = new Map<string, number>();
  const start = new Date(today.getTime() - (windowDays - 1) * DAY_MS);
  for (let i = 0; i < windowDays; i++) {
    const d = new Date(start.getTime() + i * DAY_MS);
    counts.set(isoDate(d), 0);
  }
  for (const b of bookings) {
    if (b.status === "CANCELLED") continue;
    const key = isoDate(b.scheduledAt);
    if (counts.has(key)) counts.set(key, counts.get(key)! + 1);
  }
  return Array.from(counts.entries()).map(([date, sessions]) => ({ date, sessions }));
}

export type DepartmentBucket = { department: string; sessions: number };

export function departmentBreakdown(bookings: MinimalBooking[]): DepartmentBucket[] {
  const counts = new Map<string, number>();
  for (const b of bookings) {
    if (b.status === "CANCELLED") continue;
    const dept = b.userDepartment ?? "Unassigned";
    counts.set(dept, (counts.get(dept) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([department, sessions]) => ({ department, sessions }))
    .sort((a, b) => b.sessions - a.sessions);
}

export function highRiskEmployees(users: MinimalUser[], limit: number): MinimalUser[] {
  return users
    .filter(u => u.role === "EMPLOYEE" && u.stressLevel >= 4)
    .sort((a, b) => b.stressLevel - a.stressLevel || (a.id < b.id ? -1 : 1))
    .slice(0, limit);
}
