import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { StatCard } from "@/components/admin/stat-card";
import { EngagementAreaChart } from "@/components/admin/engagement-area-chart";
import { DepartmentBarChart } from "@/components/admin/department-bar-chart";
import { BurnoutWatchList } from "@/components/admin/burnout-watch-list";
import { RecentActivityFeed } from "@/components/admin/recent-activity-feed";
import {
  averageTeamStress, budgetUsedMad, departmentBreakdown, engagementSeries,
  highRiskEmployees, sessionsThisMonth,
  type MinimalBooking, type MinimalUser,
} from "@/lib/admin-stats";
import { formatMad } from "@/lib/format";

export const metadata = { title: "Overview — Golden Hands Admin" };

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;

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
  const activeEmployees = minimalUsers.filter(u => u.role === "EMPLOYEE" && activeIds.has(u.id)).length;
  const sessions = sessionsThisMonth(minimalBookings, now);
  const avgStress = averageTeamStress(minimalUsers) ?? 0;
  const used = budgetUsedMad(minimalBookings, now);
  const engagement = engagementSeries(minimalBookings, 90);
  const departments = departmentBreakdown(minimalBookings);
  const risk = highRiskEmployees(minimalUsers, 5);
  const highRisk = risk.map((u, i) => ({
    pseudoId: `Employee #${i + 1}`, department: u.department, stressLevel: u.stressLevel,
  }));
  const recent = bookings.slice(0, 8).map(b => ({
    id: b.id, scheduledAt: b.scheduledAt, durationMin: b.durationMin, priceMad: b.priceMad,
    status: b.status, therapistName: b.therapist.name,
    department: userById.get(b.userId)?.department ?? null,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Overview</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">{company.name}.</h1>
        <p className="mt-2 text-brand-ink-soft">A quick read on how the team is doing this month.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard eyebrow="Active employees"  value={activeEmployees} suffix={`/ ${minimalUsers.filter(u => u.role === "EMPLOYEE").length}`} />
        <StatCard eyebrow="Sessions this month" value={sessions} />
        <StatCard eyebrow="Avg stress level"    value={avgStress}    suffix="/5" />
        <StatCard eyebrow="Wellness budget"     value={formatMad(used)} suffix={`/ ${formatMad(company.monthlyBudgetMad)}`} accent="gold" />
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2"><EngagementAreaChart points={engagement} /></div>
        <BurnoutWatchList rows={highRisk} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <DepartmentBarChart buckets={departments} />
        <RecentActivityFeed rows={recent} />
      </div>
    </div>
  );
}
