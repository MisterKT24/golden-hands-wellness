import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

// Pin "today" to a mid-month date so relative-day helpers don't cross month boundaries.
beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-06-15T12:00:00.000Z"));
});
afterAll(() => {
  vi.useRealTimers();
});

import {
  countActiveEmployees,
  sessionsThisMonth,
  averageTeamStress,
  budgetUsedMad,
  engagementSeries,
  departmentBreakdown,
  highRiskEmployees,
  type MinimalBooking,
  type MinimalUser,
} from "@/lib/admin-stats";

function user(id: string, dept: string, stress: number): MinimalUser {
  return { id, name: id, department: dept, stressLevel: stress, role: "EMPLOYEE" };
}
function booking(daysAgo: number, durationMin: 30 | 60, priceMad: 180 | 300, dept: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED" = "COMPLETED"): MinimalBooking {
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  return { id: `b-${daysAgo}-${dept}`, scheduledAt: d, durationMin, priceMad, status, userDepartment: dept };
}

describe("countActiveEmployees", () => {
  it("counts users with a booking or recent mood entry", () => {
    const users = [user("a","Eng",2), user("b","Eng",3), user("c","Ops",4)];
    const bookings = [booking(2, 30, 180, "Eng")];
    const moodUserIds = new Set(["a","b"]);
    expect(countActiveEmployees(users, bookings, moodUserIds, 30)).toBe(2);
  });

  it("ignores admin role", () => {
    const users = [{ ...user("admin","Ops",2), role: "ADMIN" as const }];
    expect(countActiveEmployees(users, [], new Set(["admin"]), 30)).toBe(0);
  });
});

describe("sessionsThisMonth", () => {
  it("counts confirmed and completed bookings scheduled this month", () => {
    const bookings = [
      booking(2, 30, 180, "Eng"),
      booking(60, 60, 300, "Eng"),
      booking(1, 30, 180, "Ops", "CANCELLED"),
    ];
    const now = new Date();
    expect(sessionsThisMonth(bookings, now)).toBe(1);
  });
});

describe("averageTeamStress", () => {
  it("computes mean across employees only, to 1 decimal", () => {
    const users = [user("a","Eng",2), user("b","Eng",3), user("c","Ops",4), { ...user("d","Ops",1), role: "ADMIN" as const }];
    expect(averageTeamStress(users)).toBe(3);
  });

  it("returns null with no employees", () => {
    expect(averageTeamStress([])).toBeNull();
  });
});

describe("budgetUsedMad", () => {
  it("sums priceMad for non-cancelled bookings this month", () => {
    const bookings = [
      booking(2, 30, 180, "Eng"),
      booking(5, 60, 300, "Ops"),
      booking(3, 30, 180, "Eng", "CANCELLED"),
    ];
    expect(budgetUsedMad(bookings, new Date())).toBe(480);
  });
});

describe("engagementSeries", () => {
  it("returns one bucket per day for the requested window", () => {
    const bookings = [booking(0, 30, 180, "Eng"), booking(0, 60, 300, "Eng"), booking(1, 30, 180, "Ops")];
    const points = engagementSeries(bookings, 7);
    expect(points.length).toBe(7);
    expect(points[points.length - 1].sessions).toBe(2);
    expect(points[points.length - 2].sessions).toBe(1);
  });
});

describe("departmentBreakdown", () => {
  it("aggregates session count per department, sorted desc", () => {
    const bookings = [booking(1, 30, 180, "Eng"), booking(2, 30, 180, "Eng"), booking(1, 30, 180, "Ops")];
    const buckets = departmentBreakdown(bookings);
    expect(buckets[0].department).toBe("Eng");
    expect(buckets[0].sessions).toBe(2);
    expect(buckets[1].department).toBe("Ops");
  });
});

describe("highRiskEmployees", () => {
  it("returns employees with stressLevel >= 4, sorted by stress desc, up to limit", () => {
    const users = [user("a","Eng",5), user("b","Ops",4), user("c","Eng",2), user("d","Ops",4)];
    const top = highRiskEmployees(users, 2);
    expect(top.length).toBe(2);
    expect(top[0].id).toBe("a");
  });
});
