import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMad } from "@/lib/format";

function parseMonthId(id: string): { start: Date; end: Date; label: string } | null {
  const m = id.match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  const year = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  if (month < 1 || month > 12) return null;
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end, label: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) };
}

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  const parsed = parseMonthId(id);
  if (!company || !parsed) notFound();

  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id, scheduledAt: { gte: parsed.start, lt: parsed.end } },
    include: { user: { select: { department: true } } },
  });
  const active = bookings.filter(b => b.status !== "CANCELLED");
  const completed = bookings.filter(b => b.status === "COMPLETED");
  const cancelled = bookings.filter(b => b.status === "CANCELLED");
  const budgetUsedMad = active.reduce((a, b) => a + b.priceMad, 0);
  const byDept = new Map<string, number>();
  for (const b of active) {
    const d = b.user.department ?? "Unassigned";
    byDept.set(d, (byDept.get(d) ?? 0) + 1);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-eyebrow text-brand-gold-ink">Report</p>
          <h1 className="font-display text-display-section text-brand-ink mt-2">{parsed.label}.</h1>
        </div>
        <Button variant="secondary" className="gap-2"><FileDown className="h-4 w-4" strokeWidth={1.5} /> Export PDF</Button>
      </div>

      <Section title="Summary">
        <Card className="p-7 grid grid-cols-2 sm:grid-cols-4 gap-5">
          <Stat label="Sessions"          value={String(active.length)} />
          <Stat label="Completed"         value={String(completed.length)} />
          <Stat label="Cancelled"         value={String(cancelled.length)} />
          <Stat label="Spend"             value={formatMad(budgetUsedMad)} />
        </Card>
      </Section>

      <Section title="Engagement by department">
        <Card className="p-7 space-y-3">
          {Array.from(byDept.entries()).sort((a, b) => b[1] - a[1]).map(([dept, count]) => {
            const pct = active.length ? Math.round((count / active.length) * 100) : 0;
            return (
              <div key={dept}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-brand-ink">{dept}</span>
                  <span className="text-brand-ink-soft">{count} · {pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
                  <div className="h-full bg-brand-lavender" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {byDept.size === 0 && <p className="text-sm text-brand-ink-soft">No sessions in this period.</p>}
        </Card>
      </Section>

      <Section title="Cost breakdown">
        <Card className="p-7 space-y-3 text-sm">
          <Row label="30-minute sessions" value={`${active.filter(b => b.durationMin === 30).length} × 180 MAD`} />
          <Row label="60-minute sessions" value={`${active.filter(b => b.durationMin === 60).length} × 300 MAD`} />
          <hr className="border-surface-border" />
          <Row label="Total spend"        value={formatMad(budgetUsedMad)} bold />
          <Row label="Plan cap"           value={formatMad(company.monthlyBudgetMad)} />
        </Card>
      </Section>

      <Section title="Recommendations">
        <Card className="p-7 text-sm text-brand-ink-soft leading-relaxed space-y-3">
          {bookings.length === 0 && <p>No data for this month yet. Encourage the team to schedule a session.</p>}
          {bookings.length > 0 && cancelled.length / bookings.length > 0.1 && (
            <p>Cancellation rate is {Math.round((cancelled.length / bookings.length) * 100)}%. Consider shorter reminders and a 2-hour cancel window.</p>
          )}
          {bookings.length > 0 && byDept.size > 0 && (
            <p>Top department this month: <span className="font-semibold text-brand-ink">{Array.from(byDept.entries()).sort((a, b) => b[1] - a[1])[0][0]}</span>. Spotlight them in the next all-hands.</p>
          )}
          <Badge variant="lavender">Generated automatically</Badge>
        </Card>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="text-eyebrow text-brand-ink-soft mb-3">{title}</p>
      {children}
    </section>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-brand-ink-soft">{label}</p>
      <p className="font-display text-2xl text-brand-ink mt-1">{value}</p>
    </div>
  );
}
function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-brand-ink-soft">{label}</span>
      <span className={bold ? "font-semibold text-brand-ink" : "text-brand-ink"}>{value}</span>
    </div>
  );
}
