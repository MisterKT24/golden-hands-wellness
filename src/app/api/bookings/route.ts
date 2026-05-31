import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import { pickTherapist, startOfWeek, type Candidate } from "@/lib/booking";

const bookingSchema = z.object({
  scheduledAt: z.string().datetime(),
  durationMin: z.union([z.literal(30), z.literal(60)]),
});

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const scheduledAt = new Date(parsed.data.scheduledAt);
  const durationMin = parsed.data.durationMin;
  const priceMad = durationMin === 30 ? 180 : 300;

  const assignment = await autoAssign(scheduledAt);
  if (!assignment) return NextResponse.json({ error: "No therapist available" }, { status: 409 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const booking = await prisma.booking.create({
    data: {
      userId: session.userId,
      companyId: user.companyId,
      therapistId: assignment.id,
      durationMin,
      priceMad,
      scheduledAt,
      status: "CONFIRMED",
    },
  });

  return NextResponse.json({ booking });
}

/**
 * Returns the therapist that should be assigned to a slot, or null if none free.
 * Shared between POST /api/bookings and POST /api/bookings/preview.
 */
export async function autoAssign(scheduledAt: Date): Promise<Candidate | null> {
  const hh = scheduledAt.getUTCHours().toString().padStart(2, "0");
  const mm = scheduledAt.getUTCMinutes().toString().padStart(2, "0");
  const slotTime = `${hh}:${mm}`;
  const dayStart = new Date(scheduledAt); dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(scheduledAt); dayEnd.setUTCHours(23, 59, 59, 999);

  const availabilities = await prisma.availability.findMany({
    where: { date: { gte: dayStart, lte: dayEnd } },
  });
  const eligibleIds = new Set<string>();
  for (const a of availabilities) {
    const slots = JSON.parse(a.slotsJson) as string[];
    if (slots.includes(slotTime)) eligibleIds.add(a.therapistId);
  }
  if (eligibleIds.size === 0) return null;

  const conflicts = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt,
      therapistId: { in: Array.from(eligibleIds) },
    },
    select: { therapistId: true },
  });
  for (const c of conflicts) eligibleIds.delete(c.therapistId);
  if (eligibleIds.size === 0) return null;

  const therapists = await prisma.therapist.findMany({
    where: { id: { in: Array.from(eligibleIds) } },
  });
  const weekStart = startOfWeek(scheduledAt);
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 7);

  const counts = await prisma.booking.groupBy({
    by: ["therapistId"],
    where: {
      status: "CONFIRMED",
      scheduledAt: { gte: weekStart, lt: weekEnd },
      therapistId: { in: Array.from(eligibleIds) },
    },
    _count: { therapistId: true },
  });
  const countMap = new Map<string, number>();
  for (const c of counts) countMap.set(c.therapistId, c._count.therapistId);

  const candidates: Candidate[] = therapists.map(t => ({
    id: t.id,
    name: t.name,
    rating: t.rating,
    bookingsThisWeek: countMap.get(t.id) ?? 0,
  }));
  return pickTherapist(candidates);
}
