import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import type { Role } from "./types";
import type { User } from "@prisma/client";

const COOKIE = "gh_session";

export function resolveRoleFromEmail(email: string): Role {
  return email.toLowerCase().includes("admin") ? "ADMIN" : "EMPLOYEE";
}

export type Session = { userId: string; role: Role };

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  try { return JSON.parse(raw) as Session; } catch { return null; }
}

export async function currentUser(): Promise<User | null> {
  const s = await getSession();
  if (!s) return null;
  return prisma.user.findUnique({ where: { id: s.userId } });
}

export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/sign-in");
  return u;
}

export async function requireAdmin(): Promise<User> {
  const u = await requireUser();
  if (u.role !== "ADMIN") redirect("/dashboard");
  return u;
}

export async function setSession(userId: string, role: Role) {
  const store = await cookies();
  store.set(COOKIE, JSON.stringify({ userId, role }), {
    httpOnly: true, sameSite: "lax", path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}
