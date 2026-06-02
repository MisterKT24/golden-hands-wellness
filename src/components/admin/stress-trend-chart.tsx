"use client";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { date: string; stress: number | null };

export function StressTrendChart({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 30 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Team average</h3>
      <div className="h-56 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <CartesianGrid stroke="var(--surface-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" stroke="var(--brand-ink-soft)" tickFormatter={d => d.slice(5)} tickLine={false} axisLine={false} fontSize={10} interval={4} />
            <YAxis domain={[1, 5]} ticks={[1, 3, 5]} stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={20} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="stress" connectNulls stroke="var(--brand-lavender)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand-lavender)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
