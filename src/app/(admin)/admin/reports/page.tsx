import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ReportCard } from "@/components/admin/report-card";

export const metadata = { title: "Reports — Golden Hands Admin" };

function monthBuckets(months: number): { id: string; label: string; start: Date; end: Date }[] {
  const out: { id: string; label: string; start: Date; end: Date }[] = [];
  const now = new Date(); now.setUTCDate(1); now.setUTCHours(0, 0, 0, 0);
  for (let i = 0; i < months; i++) {
    const start = new Date(now); start.setUTCMonth(now.getUTCMonth() - i);
    const end = new Date(start); end.setUTCMonth(start.getUTCMonth() + 1);
    out.push({
      id: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      label: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      start, end,
    });
  }
  return out;
}

export default async function AdminReportsPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;
  const months = monthBuckets(6);
  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id },
    select: { scheduledAt: true, status: true, priceMad: true },
  });

  type WithTrend = ReturnType<typeof monthBuckets>[number] & {
    sessions: number;
    budgetUsedMad: number;
    trend?: { value: string; tone: "up" | "down" | "flat" };
  };

  const byMonth: WithTrend[] = months.map(m => {
    const inMonth = bookings.filter(b => b.scheduledAt >= m.start && b.scheduledAt < m.end && b.status !== "CANCELLED");
    return {
      ...m,
      sessions: inMonth.length,
      budgetUsedMad: inMonth.reduce((a, b) => a + b.priceMad, 0),
    };
  });

  for (let i = 0; i < byMonth.length; i++) {
    const cur = byMonth[i];
    const prev = byMonth[i + 1];
    if (!prev) continue;
    const diff = cur.sessions - prev.sessions;
    cur.trend = diff === 0
      ? { value: "no change", tone: "flat" }
      : { value: `${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} vs ${prev.label}`, tone: diff > 0 ? "down" : "up" };
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Reports</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Monthly wellness reports.</h1>
        <p className="mt-2 text-brand-ink-soft">Auto-generated each month. PDF export available on each.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {byMonth.map((m, i) => (
          <ReportCard
            key={m.id}
            id={m.id}
            monthLabel={m.label}
            featured={i === 0}
            sessions={m.sessions}
            budgetUsedMad={m.budgetUsedMad}
            budgetCapMad={company.monthlyBudgetMad}
            trend={m.trend}
          />
        ))}
      </div>
    </div>
  );
}
