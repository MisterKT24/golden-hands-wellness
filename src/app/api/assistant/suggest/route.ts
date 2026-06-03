import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import { pickTrigger, empatheticReply, type Suggestion } from "@/lib/assistant";

const schema = z.object({ message: z.string().min(1).max(500) });

export async function POST(req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  const stressLevel = user?.stressLevel ?? 3;
  const trigger = pickTrigger(parsed.data.message, stressLevel);

  const matches = await prisma.assistantSuggestion.findMany({ where: { trigger } });
  let chosen: Suggestion | null = null;
  if (matches.length > 0) {
    chosen = matches[Math.floor(Math.random() * matches.length)];
  } else {
    const any = await prisma.assistantSuggestion.findFirst();
    chosen = any ?? null;
  }

  const reply = empatheticReply(parsed.data.message, chosen);
  return NextResponse.json({ suggestion: chosen, reply });
}
