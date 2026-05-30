import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

export async function GET(_req: Request) {
  await mockLatency();
  const therapists = await prisma.therapist.findMany({
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
  });
  return NextResponse.json({ therapists });
}
