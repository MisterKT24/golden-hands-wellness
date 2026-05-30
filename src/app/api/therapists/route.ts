import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- preserved to match Next.js route handler signature and existing test invocations that pass a Request
export async function GET(_req: Request) {
  await mockLatency();
  const therapists = await prisma.therapist.findMany({
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
  });
  return NextResponse.json({ therapists });
}
