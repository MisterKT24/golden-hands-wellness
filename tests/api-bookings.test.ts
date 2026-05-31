import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { POST as POST_CREATE } from "@/app/api/bookings/route";
import { POST as POST_PREVIEW } from "@/app/api/bookings/preview/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;
let availDateStr: string;
let availSlot: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });

  const future = await prisma.availability.findFirst({
    where: { date: { gt: new Date() } },
    orderBy: { date: "asc" },
  });
  availDateStr = future!.date.toISOString().slice(0, 10);
  const slots = JSON.parse(future!.slotsJson) as string[];
  availSlot = slots[0];
});

function payload() {
  return {
    scheduledAt: `${availDateStr}T${availSlot}:00.000Z`,
    durationMin: 30,
  };
}

describe("POST /api/bookings/preview", () => {
  it("returns a therapist for an available slot", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapist?.id).toBeTruthy();
    expect(typeof data.therapist.name).toBe("string");
  });

  it("returns 409 when no therapist is available for the slot", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify({
          scheduledAt: "2099-12-31T09:00:00.000Z",
          durationMin: 30,
        }),
      }),
    );
    expect(res.status).toBe(409);
  });

  it("rejects invalid durationMin", async () => {
    const res = await POST_PREVIEW(
      new Request("http://localhost/api/bookings/preview", {
        method: "POST",
        body: JSON.stringify({ scheduledAt: payload().scheduledAt, durationMin: 45 }),
      }),
    );
    expect(res.status).toBe(400);
  });
});

describe("POST /api/bookings", () => {
  it("creates a confirmed booking with the auto-assigned therapist", async () => {
    const before = await prisma.booking.count({ where: { userId } });
    const res = await POST_CREATE(
      new Request("http://localhost/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.booking.userId).toBe(userId);
    expect(data.booking.status).toBe("CONFIRMED");
    expect(data.booking.durationMin).toBe(30);
    expect(data.booking.priceMad).toBe(180);
    expect(data.booking.therapistId).toBeTruthy();
    const after = await prisma.booking.count({ where: { userId } });
    expect(after).toBe(before + 1);
  });

  it("rejects unauthenticated requests", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await POST_CREATE(
      new Request("http://localhost/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload()),
      }),
    );
    expect(res.status).toBe(401);
  });
});
