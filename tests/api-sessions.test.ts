import { describe, it, expect, beforeAll, vi } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    getSession: vi.fn(async () => null),
  };
});

import { GET } from "@/app/api/sessions/route";
import { PATCH } from "@/app/api/sessions/[id]/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;
let upcomingBookingId: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
  const upcoming = await prisma.booking.findFirst({
    where: { userId, status: "CONFIRMED", scheduledAt: { gt: new Date() } },
  });
  upcomingBookingId = upcoming?.id ?? "";
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });
});

function reqWithCookie(url: string, init?: RequestInit) {
  return new Request(url, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      cookie: `gh_session=${encodeURIComponent(JSON.stringify({ userId, role: "EMPLOYEE" }))}`,
    },
  });
}

describe("GET /api/sessions", () => {
  it("returns the signed-in user's bookings grouped into upcoming and past", async () => {
    const res = await GET(reqWithCookie("http://localhost/api/sessions"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.upcoming)).toBe(true);
    expect(Array.isArray(data.past)).toBe(true);
    expect(data.upcoming.length + data.past.length).toBeGreaterThan(0);
    for (const b of [...data.upcoming, ...data.past]) {
      expect(b.userId).toBe(userId);
    }
  });

  it("returns 401 with no cookie", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await GET(new Request("http://localhost/api/sessions"));
    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/sessions/[id]", () => {
  it("cancels a confirmed booking the user owns", async () => {
    if (!upcomingBookingId) return;
    const res = await PATCH(
      reqWithCookie(`http://localhost/api/sessions/${upcomingBookingId}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: Promise.resolve({ id: upcomingBookingId }) },
    );
    expect(res.status).toBe(200);
    const fresh = await prisma.booking.findUnique({ where: { id: upcomingBookingId } });
    expect(fresh?.status).toBe("CANCELLED");
  });

  it("returns 403 when cancelling another user's booking", async () => {
    const someoneElse = await prisma.booking.findFirst({
      where: { userId: { not: userId } },
    });
    if (!someoneElse) return;
    const res = await PATCH(
      reqWithCookie(`http://localhost/api/sessions/${someoneElse.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: Promise.resolve({ id: someoneElse.id }) },
    );
    expect(res.status).toBe(403);
  });
});
