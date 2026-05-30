import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await mockLatency();
  const { id } = await params;
  const therapist = await prisma.therapist.findUnique({ where: { id } });
  if (!therapist) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const reviews = await prisma.review.findMany({
    where: { therapistId: id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return NextResponse.json({ therapist, reviews });
}
