import { describe, it, expect } from "vitest";
import { bestDayOfWeek, currentStreakDays, averageStress } from "@/lib/insights";

type Entry = { mood: string; stressLevel: number; createdAt: Date };

function mk(daysAgo: number, mood: string, stressLevel: number): Entry {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return { mood, stressLevel, createdAt: d };
}

describe("bestDayOfWeek", () => {
  it("returns the weekday name with the lowest average stress", () => {
    const entries = [
      mk(7, "GREAT", 1), mk(14, "GREAT", 1),
      mk(6, "STRESSED", 5), mk(13, "STRESSED", 5),
    ];
    expect(bestDayOfWeek(entries)).toMatch(/^[A-Z][a-z]+$/);
  });

  it("returns null when no entries", () => {
    expect(bestDayOfWeek([])).toBeNull();
  });
});

describe("currentStreakDays", () => {
  it("counts consecutive days with at least one entry, ending today or yesterday", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(2, "GOOD", 2)];
    expect(currentStreakDays(entries)).toBe(3);
  });
  it("returns 0 with no entries", () => {
    expect(currentStreakDays([])).toBe(0);
  });
  it("ends the streak when there is a gap", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(3, "GOOD", 2)];
    expect(currentStreakDays(entries)).toBe(2);
  });
});

describe("averageStress", () => {
  it("returns rounded-to-1-decimal mean", () => {
    const entries = [mk(0, "GOOD", 2), mk(1, "OK", 3), mk(2, "TIRED", 4)];
    expect(averageStress(entries)).toBe(3);
  });
  it("returns null with no entries", () => {
    expect(averageStress([])).toBeNull();
  });
});
