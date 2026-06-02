import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight } from "lucide-react";

type Props = {
  id: string;
  monthLabel: string;
  featured?: boolean;
  sessions: number;
  budgetUsedMad: number;
  budgetCapMad: number;
  trend?: { value: string; tone: "up" | "down" | "flat" };
};

export function ReportCard({ id, monthLabel, featured, sessions, budgetUsedMad, budgetCapMad, trend }: Props) {
  return (
    <Link href={`/admin/reports/${id}`}>
      <Card className={`p-7 transition relative ${featured ? "ring-2 ring-brand-gold/40 shadow-glow-gold" : "hover:-translate-y-1 hover:shadow-lift"}`}>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={featured ? "gold" : "outline"}>{featured ? "Latest" : "Monthly"}</Badge>
          <FileText className="h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
        </div>
        <p className="font-display text-2xl text-brand-ink">{monthLabel}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Sessions</p>
            <p className="font-semibold text-brand-ink mt-1">{sessions}</p>
          </div>
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Spend</p>
            <p className="font-semibold text-brand-ink mt-1">{budgetUsedMad.toLocaleString("en-GB")} / {budgetCapMad.toLocaleString("en-GB")} MAD</p>
          </div>
        </div>
        {trend && (
          <p className={`mt-4 text-xs font-medium ${trend.tone === "down" ? "text-status-success" : trend.tone === "up" ? "text-status-danger" : "text-brand-ink-soft"}`}>
            {trend.tone === "down" ? "↓" : trend.tone === "up" ? "↑" : "→"} {trend.value}
          </p>
        )}
        <p className="mt-5 inline-flex items-center gap-1 text-sm text-brand-gold-ink">Open report <ArrowRight className="h-3.5 w-3.5" /></p>
      </Card>
    </Link>
  );
}
