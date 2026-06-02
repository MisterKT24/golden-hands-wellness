"use client";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { date: string; sessions: number };

export function EngagementAreaChart({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 90 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Engagement</h3>
      <div className="h-64 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points}>
            <defs>
              <linearGradient id="engagement-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-lavender)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--brand-lavender)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--surface-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" stroke="var(--brand-ink-soft)" tickFormatter={d => d.slice(5)} tickLine={false} axisLine={false} fontSize={10} interval={11} />
            <YAxis stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={24} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Area type="monotone" dataKey="sessions" stroke="var(--brand-lavender)" strokeWidth={2.5} fill="url(#engagement-grad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
