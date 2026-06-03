import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET } from "@/app/api/admin/overview/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let adminId: string;
let employeeId: string;

beforeAll(async () => {
  await runSeed();
  const admin = await prisma.user.findUnique({ where: { email: "karim@atlaslabs.co" } });
  adminId = admin!.id;
  const emp = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  employeeId = emp!.id;
});

describe("GET /api/admin/overview", () => {
  it("returns aggregated stats for the admin's company", async () => {
    mockedAuth.getSession.mockResolvedValueOnce({ userId: adminId, role: "ADMIN" });
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(typeof data.stats.activeEmployees).toBe("number");
    expect(typeof data.stats.sessionsThisMonth).toBe("number");
    expect(typeof data.stats.averageStress).toBe("number");
    expect(typeof data.stats.budgetUsedMad).toBe("number");
    expect(typeof data.stats.budgetCapMad).toBe("number");
    expect(Array.isArray(data.engagement)).toBe(true);
    expect(data.engagement.length).toBe(90);
    expect(Array.isArray(data.departments)).toBe(true);
    expect(Array.isArray(data.highRisk)).toBe(true);
    expect(Array.isArray(data.recent)).toBe(true);
  });

  it("returns 403 to non-admins", async () => {
    mockedAuth.getSession.mockResolvedValueOnce({ userId: employeeId, role: "EMPLOYEE" });
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    expect(res.status).toBe(403);
  });

  it("returns 401 to anonymous", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await GET(new Request("http://localhost/api/admin/overview"));
    expect(res.status).toBe(401);
  });
});
