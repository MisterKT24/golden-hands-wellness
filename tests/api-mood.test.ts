import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET, POST } from "@/app/api/mood/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;

beforeAll(async () => {
  await runSeed();
  const user = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = user!.id;
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });
});

describe("GET /api/mood", () => {
  it("returns the signed-in user's recent mood entries", async () => {
    const res = await GET(new Request("http://localhost/api/mood?days=30"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.entries)).toBe(true);
    for (const e of data.entries) expect(e.userId).toBe(userId);
  });

  it("rejects unauthenticated requests", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await GET(new Request("http://localhost/api/mood"));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/mood", () => {
  it("creates a mood entry for the signed-in user", async () => {
    const before = await prisma.moodEntry.count({ where: { userId } });
    const res = await POST(
      new Request("http://localhost/api/mood", {
        method: "POST",
        body: JSON.stringify({ mood: "GOOD", stressLevel: 2, note: "Productive morning." }),
      }),
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.entry.mood).toBe("GOOD");
    expect(data.entry.userId).toBe(userId);
    const after = await prisma.moodEntry.count({ where: { userId } });
    expect(after).toBe(before + 1);
  });

  it("rejects invalid moods", async () => {
    const res = await POST(
      new Request("http://localhost/api/mood", {
        method: "POST",
        body: JSON.stringify({ mood: "EUPHORIC", stressLevel: 1 }),
      }),
    );
    expect(res.status).toBe(400);
  });
});
