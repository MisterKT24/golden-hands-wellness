import { NextResponse } from "next/server";
import { z } from "zod";
import { mockLatency } from "@/lib/latency";
import { prisma } from "@/lib/db";
import { autoAssign } from "../route";

const schema = z.object({
  scheduledAt: z.string().datetime(),
  durationMin: z.union([z.literal(30), z.literal(60)]),
});

export async function POST(req: Request) {
  await mockLatency();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const assignment = await autoAssign(new Date(parsed.data.scheduledAt));
  if (!assignment) return NextResponse.json({ error: "No therapist available" }, { status: 409 });

  const therapist = await prisma.therapist.findUnique({ where: { id: assignment.id } });
  return NextResponse.json({ therapist });
}
