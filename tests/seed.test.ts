import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";

describe("seed script", () => {
  beforeAll(async () => {
    await runSeed();
  });

  it("creates exactly 1 company (Atlas Labs)", async () => {
    const companies = await prisma.company.findMany();
    expect(companies).toHaveLength(1);
    expect(companies[0].name).toBe("Atlas Labs");
  });

  it("creates exactly 1 admin and 23 employees", async () => {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    const employees = await prisma.user.count({ where: { role: "EMPLOYEE" } });
    expect(admins).toBe(1);
    expect(employees).toBe(23);
  });

  it("creates 6 therapists", async () => {
    expect(await prisma.therapist.count()).toBe(6);
  });

  it("creates 4 plans with the correct slugs", async () => {
    const slugs = (await prisma.plan.findMany()).map(p => p.slug).sort();
    expect(slugs).toEqual(["enterprise", "per-session-30", "per-session-60", "team"]);
  });

  it("creates only valid bookings (durationMin/priceMad pairs)", async () => {
    const bookings = await prisma.booking.findMany();
    expect(bookings.length).toBeGreaterThan(50);
    for (const b of bookings) {
      expect([30, 60]).toContain(b.durationMin);
      if (b.durationMin === 30) expect(b.priceMad).toBe(180);
      if (b.durationMin === 60) expect(b.priceMad).toBe(300);
    }
  });

  it("is idempotent — running again produces the same counts", async () => {
    const before = await prisma.user.count();
    await runSeed();
    const after = await prisma.user.count();
    expect(after).toBe(before);
  });
});
