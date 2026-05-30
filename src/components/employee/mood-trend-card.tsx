"use client";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";

type Point = { day: string; stress: number };

export function MoodTrendCard({ points }: { points: Point[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Last 14 days</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Stress trend</h3>
      <div className="h-40 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <XAxis dataKey="day" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} />
            <YAxis domain={[1, 5]} ticks={[1, 3, 5]} stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} width={20} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="stress" stroke="var(--brand-lavender)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand-lavender)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
