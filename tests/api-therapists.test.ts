import { describe, it, expect, beforeAll } from "vitest";
import { prisma } from "@/lib/db";
import { runSeed } from "../prisma/seed";
import { GET as GET_LIST } from "@/app/api/therapists/route";
import { GET as GET_ONE } from "@/app/api/therapists/[id]/route";

let firstId: string;

beforeAll(async () => {
  await runSeed();
  const t = await prisma.therapist.findFirst({ orderBy: { rating: "desc" } });
  firstId = t!.id;
});

describe("GET /api/therapists", () => {
  it("returns 6 therapists sorted by rating desc by default", async () => {
    const res = await GET_LIST(new Request("http://localhost/api/therapists"));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapists.length).toBe(6);
    const ratings = data.therapists.map((t: { rating: number }) => t.rating);
    const sorted = [...ratings].sort((a, b) => b - a);
    expect(ratings).toEqual(sorted);
  });
});

describe("GET /api/therapists/[id]", () => {
  it("returns the therapist with their reviews", async () => {
    const res = await GET_ONE(
      new Request(`http://localhost/api/therapists/${firstId}`),
      { params: Promise.resolve({ id: firstId }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.therapist.id).toBe(firstId);
    expect(Array.isArray(data.reviews)).toBe(true);
  });

  it("returns 404 for unknown therapist", async () => {
    const res = await GET_ONE(
      new Request("http://localhost/api/therapists/does-not-exist"),
      { params: Promise.resolve({ id: "does-not-exist" }) },
    );
    expect(res.status).toBe(404);
  });
});
