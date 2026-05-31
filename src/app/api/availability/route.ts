import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { mockLatency } from "@/lib/latency";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function GET(req: Request) {
  await mockLatency();
  const url = new URL(req.url);
  const dateStr = url.searchParams.get("date");
  const parsed = dateSchema.safeParse(dateStr);
  if (!parsed.success) return NextResponse.json({ error: "Invalid date" }, { status: 400 });

  const dayStart = new Date(`${parsed.data}T00:00:00.000Z`);
  const dayEnd = new Date(`${parsed.data}T23:59:59.999Z`);

  const availabilities = await prisma.availability.findMany({
    where: { date: { gte: dayStart, lte: dayEnd } },
  });

  const bookings = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      scheduledAt: { gte: dayStart, lte: dayEnd },
    },
    select: { therapistId: true, scheduledAt: true },
  });

  const bookedKey = new Set<string>();
  for (const b of bookings) {
    const hh = b.scheduledAt.getUTCHours().toString().padStart(2, "0");
    const mm = b.scheduledAt.getUTCMinutes().toString().padStart(2, "0");
    bookedKey.add(`${b.therapistId}@${hh}:${mm}`);
  }

  const slotMap = new Map<string, Set<string>>();
  for (const a of availabilities) {
    const slots = JSON.parse(a.slotsJson) as string[];
    for (const time of slots) {
      if (bookedKey.has(`${a.therapistId}@${time}`)) continue;
      if (!slotMap.has(time)) slotMap.set(time, new Set());
      slotMap.get(time)!.add(a.therapistId);
    }
  }

  const slots = Array.from(slotMap.entries())
    .map(([time, set]) => ({ time, availableCount: set.size }))
    .sort((a, b) => a.time.localeCompare(b.time));

  return NextResponse.json({ slots });
}
