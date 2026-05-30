import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- preserved to match Next.js route handler signature and existing test invocations that pass a Request
export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookings = await prisma.booking.findMany({
    where: { userId: session.userId },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { id: true, name: true, avatarUrl: true, rating: true } } },
  });

  const now = new Date();
  const upcoming = bookings
    .filter(b => b.status === "CONFIRMED" && b.scheduledAt > now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const past = bookings.filter(b => !(b.status === "CONFIRMED" && b.scheduledAt > now));

  return NextResponse.json({ upcoming, past });
}
