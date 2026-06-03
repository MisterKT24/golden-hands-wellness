import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ plan: string }> },
) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  if (!found) return NextResponse.json({ error: "Unknown plan" }, { status: 404 });

  // Simulate a payment processor round-trip.
  await new Promise(r => setTimeout(r, 1500));

  const confirmationId = `GH-${Date.now().toString(36).toUpperCase()}`;
  return NextResponse.json({ ok: true, confirmationId, plan: found.slug });
}
