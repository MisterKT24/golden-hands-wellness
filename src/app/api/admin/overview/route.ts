import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";
import {
  averageTeamStress,
  budgetUsedMad,
  departmentBreakdown,
  engagementSeries,
  highRiskEmployees,
  sessionsThisMonth,
  type MinimalBooking,
  type MinimalUser,
} from "@/lib/admin-stats";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- preserved to match Next.js route handler signature and existing test invocations that pass a Request
export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!admin) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return NextResponse.json({ error: "Company not found" }, { status: 404 });

  const users = await prisma.user.findMany({ where: { companyId: company.id } });
  const userById = new Map(users.map(u => [u.id, u]));
  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { name: true } } },
  });

  const since = new Date(); since.setDate(since.getDate() - 30);
  const activeIds = new Set<string>();
  for (const b of bookings) if (b.status !== "CANCELLED" && b.scheduledAt >= since) activeIds.add(b.userId);
  const recentMoods = await prisma.moodEntry.findMany({
    where: { user: { companyId: company.id }, createdAt: { gte: since } },
    select: { userId: true },
  });
  for (const m of recentMoods) activeIds.add(m.userId);

  const minimalUsers: MinimalUser[] = users.map(u => ({
    id: u.id, name: u.name, department: u.department, stressLevel: u.stressLevel,
    role: u.role as "EMPLOYEE" | "ADMIN",
  }));

  const minimalBookings: MinimalBooking[] = bookings.map(b => ({
    id: b.id,
    scheduledAt: b.scheduledAt,
    durationMin: b.durationMin as 30 | 60,
    priceMad: b.priceMad as 180 | 300,
    status: b.status as "CONFIRMED" | "COMPLETED" | "CANCELLED",
    userDepartment: userById.get(b.userId)?.department ?? null,
  }));

  const now = new Date();
  const stats = {
    activeEmployees: minimalUsers.filter(u => u.role === "EMPLOYEE" && activeIds.has(u.id)).length,
    sessionsThisMonth: sessionsThisMonth(minimalBookings, now),
    averageStress: averageTeamStress(minimalUsers) ?? 0,
    budgetUsedMad: budgetUsedMad(minimalBookings, now),
    budgetCapMad: company.monthlyBudgetMad,
  };

  const engagement = engagementSeries(minimalBookings, 90);
  const departments = departmentBreakdown(minimalBookings);

  const risk = highRiskEmployees(minimalUsers, 5);
  const highRisk = risk.map((u, i) => ({
    pseudoId: `emp-${i + 1}`,
    department: u.department,
    stressLevel: u.stressLevel,
  }));

  const recent = bookings.slice(0, 8).map(b => ({
    id: b.id,
    scheduledAt: b.scheduledAt,
    durationMin: b.durationMin,
    priceMad: b.priceMad,
    status: b.status,
    therapistName: b.therapist.name,
    department: userById.get(b.userId)?.department ?? null,
  }));

  return NextResponse.json({ stats, engagement, departments, highRisk, recent });
}
