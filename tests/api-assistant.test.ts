import { vi, describe, it, expect, beforeAll } from "vitest";

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return { ...actual, getSession: vi.fn(async () => null) };
});

import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { POST } from "@/app/api/assistant/suggest/route";
import * as authMod from "@/lib/auth";

const mockedAuth = authMod as unknown as { getSession: ReturnType<typeof vi.fn> };

let userId: string;

beforeAll(async () => {
  await runSeed();
  const u = await prisma.user.findUnique({ where: { email: "sara@atlaslabs.co" } });
  userId = u!.id;
  mockedAuth.getSession.mockResolvedValue({ userId, role: "EMPLOYEE" });
});

describe("POST /api/assistant/suggest", () => {
  it("returns a suggestion and a reply for a stress message", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "I feel really stressed" }),
    }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.suggestion).toBeTruthy();
    expect(typeof data.suggestion.title).toBe("string");
    expect(typeof data.reply).toBe("string");
    expect(data.reply.length).toBeGreaterThan(0);
  });

  it("always returns a suggestion even for an unmatched message (stress-band fallback)", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "asdfghjkl" }),
    }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.suggestion).toBeTruthy();
  });

  it("rejects an empty message", async () => {
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "" }),
    }));
    expect(res.status).toBe(400);
  });

  it("rejects unauthenticated requests", async () => {
    mockedAuth.getSession.mockResolvedValueOnce(null);
    const res = await POST(new Request("http://localhost/api/assistant/suggest", {
      method: "POST",
      body: JSON.stringify({ message: "hi" }),
    }));
    expect(res.status).toBe(401);
  });
});
