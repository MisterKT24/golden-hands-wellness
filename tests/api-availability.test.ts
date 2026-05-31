import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET } from "@/app/api/availability/route";

let seedDateStr: string;

beforeAll(async () => {
  await runSeed();
  const av = await prisma.availability.findFirst({ orderBy: { date: "asc" } });
  seedDateStr = av!.date.toISOString().slice(0, 10);
});

describe("GET /api/availability", () => {
  it("returns slots with availableCount for a date with availability", async () => {
    const res = await GET(new Request(`http://localhost/api/availability?date=${seedDateStr}`));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.slots)).toBe(true);
    expect(data.slots.length).toBeGreaterThan(0);
    for (const s of data.slots) {
      expect(typeof s.time).toBe("string");
      expect(s.time).toMatch(/^\d{2}:\d{2}$/);
      expect(typeof s.availableCount).toBe("number");
      expect(s.availableCount).toBeGreaterThanOrEqual(0);
    }
  });

  it("returns empty slots for a date with no availability (e.g. far future)", async () => {
    const res = await GET(new Request("http://localhost/api/availability?date=2099-12-31"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.slots).toEqual([]);
  });

  it("rejects invalid date format", async () => {
    const res = await GET(new Request("http://localhost/api/availability?date=banana"));
    expect(res.status).toBe(400);
  });
});
