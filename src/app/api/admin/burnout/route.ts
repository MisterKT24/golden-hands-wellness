import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { mockLatency } from "@/lib/latency";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_req: Request) {
  await mockLatency();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!admin) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const employees = await prisma.user.findMany({
    where: { companyId: admin.companyId, role: "EMPLOYEE" },
    orderBy: { stressLevel: "desc" },
  });
  const since = new Date(); since.setDate(since.getDate() - 30);
  const moods = await prisma.moodEntry.findMany({
    where: { user: { companyId: admin.companyId }, createdAt: { gte: since } },
  });

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const cells: { row: number; col: number; stress: number }[] = [];
  employees.forEach((emp, rowIdx) => {
    days.forEach((day, colIdx) => {
      const dayMoods = moods.filter(m =>
        m.userId === emp.id && m.createdAt.toISOString().slice(0, 10) === day,
      );
      if (dayMoods.length === 0) return;
      const avg = dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length;
      cells.push({ row: rowIdx, col: colIdx, stress: Math.round(avg) });
    });
  });
  const trend = days.map(day => {
    const dayMoods = moods.filter(m => m.createdAt.toISOString().slice(0, 10) === day);
    const avg = dayMoods.length ? dayMoods.reduce((a, m) => a + m.stressLevel, 0) / dayMoods.length : null;
    return { date: day, stress: avg !== null ? Math.round(avg * 10) / 10 : null };
  });
  const highRisk = employees
    .filter(e => e.stressLevel >= 4)
    .slice(0, 5)
    .map((e, i) => ({ pseudoId: `Employee #${i + 1}`, department: e.department, stressLevel: e.stressLevel }));

  return NextResponse.json({
    employeeCount: employees.length,
    days,
    cells,
    trend,
    highRisk,
  });
}
