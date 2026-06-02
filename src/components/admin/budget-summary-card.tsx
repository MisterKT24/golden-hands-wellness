import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { formatMad } from "@/lib/format";

type Props = {
  planName: string;
  cap: number;
  used: number;
  daysUntilRenew: number;
  sessionsUsed: number;
  sessionsCap: number;
};

export function BudgetSummaryCard({ planName, cap, used, daysUntilRenew, sessionsUsed, sessionsCap }: Props) {
  const pct = Math.min(100, Math.round((used / cap) * 100));
  return (
    <Card className="p-8 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-brand-gold/20 blur-3xl pointer-events-none" />
      <div className="relative grid md:grid-cols-2 gap-8">
        <div>
          <Badge variant="gold" className="mb-3">Current plan</Badge>
          <p className="font-display text-display-card text-brand-ink">{planName}</p>
          <p className="text-brand-ink-soft text-sm mt-2">{formatMad(cap)} per month · renews in {daysUntilRenew} days</p>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-ink-soft">Spend</span>
              <span className="font-semibold text-brand-ink">{formatMad(used)} / {formatMad(cap)}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
              <div className="h-full bg-brand-gold" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-brand-ink-soft">{pct}% used this month</p>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-brand-ink-soft">Sessions included</span>
            <span className="font-semibold text-brand-ink">{sessionsUsed} / {sessionsCap}</span>
          </div>
        </div>
        <Card className="p-6 bg-gradient-to-br from-brand-lavender/15 via-surface-raised to-brand-gold/15">
          <p className="text-eyebrow text-brand-lavender-ink inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> Upgrade
          </p>
          <p className="font-display text-xl text-brand-ink mt-3">Move to Enterprise.</p>
          <p className="mt-2 text-sm text-brand-ink-soft">Unlimited employees, full analytics, dedicated success manager.</p>
          <Button asChild variant="gold" className="mt-5 w-full">
            <Link href="/for-companies">Talk to sales</Link>
          </Button>
        </Card>
      </div>
    </Card>
  );
}
