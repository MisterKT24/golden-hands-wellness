"use client";
import { PieChart, Pie, ResponsiveContainer, Cell, Tooltip, Legend } from "recharts";
import { Card } from "@/components/ui/card";

type Slice = { name: string; value: number };

const COLORS = ["var(--brand-lavender)", "var(--brand-gold)"];

export function CostSplitChart({ slices }: { slices: Slice[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Cost split</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Plan vs per-session</h3>
      <div className="h-56 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
              {slices.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
