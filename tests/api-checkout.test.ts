import { describe, it, expect, beforeAll } from "vitest";
import { runSeed } from "../prisma/seed";
import { POST } from "@/app/api/checkout/[plan]/route";

beforeAll(async () => {
  await runSeed();
});

describe("POST /api/checkout/[plan]", () => {
  it("succeeds for a known plan slug", async () => {
    const res = await POST(
      new Request("http://localhost/api/checkout/team", { method: "POST", body: JSON.stringify({}) }),
      { params: Promise.resolve({ plan: "team" }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(typeof data.confirmationId).toBe("string");
    expect(data.confirmationId.length).toBeGreaterThan(0);
  });

  it("returns 404 for an unknown plan slug", async () => {
    const res = await POST(
      new Request("http://localhost/api/checkout/not-a-plan", { method: "POST", body: JSON.stringify({}) }),
      { params: Promise.resolve({ plan: "not-a-plan" }) },
    );
    expect(res.status).toBe(404);
  });
});
