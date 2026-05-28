import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { setSession } from "@/lib/auth";
import type { Role } from "@/lib/types";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const lower = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: lower } });
  if (!user) {
    return NextResponse.json(
      { error: "No account. Try sara@atlaslabs.co or amine@atlaslabs.co." },
      { status: 404 }
    );
  }

  const role = user.role as Role;
  await setSession(user.id, role);

  return NextResponse.json({ ok: true, redirect: role === "ADMIN" ? "/admin" : "/dashboard" });
}
