import { Card } from "@/components/ui/card";
import { BurnoutHeatmap } from "@/components/admin/burnout-heatmap";
import { HighRiskList } from "@/components/admin/high-risk-list";
import { StressTrendChart } from "@/components/admin/stress-trend-chart";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Burnout — Golden Hands Admin" };

export default async function AdminBurnoutPage() {
  const admin = await requireAdmin();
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

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Burnout</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Where the pressure is.</h1>
        <p className="mt-2 text-brand-ink-soft">Anonymized stress patterns across the team over the last 30 days.</p>
      </div>
      <Card className="p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Stress heatmap</p>
            <h2 className="font-display text-xl text-brand-ink mt-1">Rows = employees · Columns = days</h2>
          </div>
          <div className="hidden md:flex flex-wrap gap-2 text-[11px] text-brand-ink-soft">
            {["mood-great","mood-good","mood-ok","mood-tired","mood-stressed"].map((c, i) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded-sm bg-${c}`} />{["1","2","3","4","5"][i]}
              </span>
            ))}
          </div>
        </div>
        <BurnoutHeatmap employeeCount={employees.length} days={days} cells={cells} />
      </Card>
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-5">
        <div>
          <p className="text-eyebrow text-brand-gold-ink mb-3">High-risk callouts</p>
          <HighRiskList rows={highRisk} />
        </div>
        <StressTrendChart points={trend} />
      </div>
    </div>
  );
}
