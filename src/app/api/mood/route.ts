import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

const moodValues = ["GREAT", "GOOD", "OK", "TIRED", "STRESSED"] as const;
const postSchema = z.object({
  mood: z.enum(moodValues),
  stressLevel: z.number().int().min(1).max(5),
  note: z.string().max(280).optional(),
});

export async function GET(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const days = Math.max(1, Math.min(90, parseInt(url.searchParams.get("days") ?? "30", 10) || 30));
  const since = new Date();
  since.setDate(since.getDate() - days);

  const entries = await prisma.moodEntry.findMany({
    where: { userId: session.userId, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ entries });
}

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const entry = await prisma.moodEntry.create({
    data: {
      userId: session.userId,
      mood: parsed.data.mood,
      stressLevel: parsed.data.stressLevel,
      note: parsed.data.note,
    },
  });

  await prisma.user.update({
    where: { id: session.userId },
    data: { stressLevel: parsed.data.stressLevel },
  });

  return NextResponse.json({ entry });
}
