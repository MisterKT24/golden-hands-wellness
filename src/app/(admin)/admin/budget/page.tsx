import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { BudgetSummaryCard } from "@/components/admin/budget-summary-card";
import { InvoiceList } from "@/components/admin/invoice-list";
import { CostSplitChart } from "@/components/admin/cost-split-chart";
import { formatSessionDate } from "@/lib/format";

export const metadata = { title: "Budget — Golden Hands Admin" };

const SESSION_CAP = 20;

export default async function AdminBudgetPage() {
  const admin = await requireAdmin();
  const company = await prisma.company.findUnique({ where: { id: admin.companyId } });
  if (!company) return null;

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const monthEnd   = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  const bookings = await prisma.booking.findMany({
    where: { companyId: company.id, status: { not: "CANCELLED" }, scheduledAt: { gte: monthStart, lt: monthEnd } },
  });
  const used = bookings.reduce((a, b) => a + b.priceMad, 0);
  const daysUntilRenew = Math.ceil((monthEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

  const invoices = Array.from({ length: 6 }).map((_, i) => {
    const start = new Date(monthStart); start.setUTCMonth(monthStart.getUTCMonth() - (i + 1));
    return {
      id: `INV-${start.getUTCFullYear()}${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      period: start.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      issuedAt: formatSessionDate(start),
      amountMad: company.monthlyBudgetMad,
      status: "PAID" as const,
    };
  });

  const includedSessions = Math.min(SESSION_CAP, bookings.length);
  const planValue = includedSessions * (company.monthlyBudgetMad / SESSION_CAP);
  const extraValue = bookings.slice(SESSION_CAP).reduce((a, b) => a + b.priceMad, 0);
  const slices = [
    { name: "Plan-included", value: Math.round(planValue) },
    { name: "Per-session add-on", value: extraValue || 1 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Budget</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">{company.name}&apos;s plan.</h1>
        <p className="mt-2 text-brand-ink-soft">Plan usage, invoices, and a quick view of where your spend lands.</p>
      </div>
      <BudgetSummaryCard
        planName="Team Plan"
        cap={company.monthlyBudgetMad}
        used={used}
        daysUntilRenew={daysUntilRenew}
        sessionsUsed={Math.min(bookings.length, SESSION_CAP)}
        sessionsCap={SESSION_CAP}
      />
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <div>
          <p className="text-eyebrow text-brand-ink-soft mb-3">Past invoices</p>
          <InvoiceList rows={invoices} />
        </div>
        <CostSplitChart slices={slices} />
      </div>
    </div>
  );
}
