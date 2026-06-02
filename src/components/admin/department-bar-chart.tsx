"use client";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Card } from "@/components/ui/card";

type Bucket = { department: string; sessions: number };

const COLORS = ["var(--brand-lavender)", "var(--brand-blue-ink)", "var(--brand-gold)"];

export function DepartmentBarChart({ buckets }: { buckets: Bucket[] }) {
  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft">Sessions by department</p>
      <h3 className="font-display text-xl text-brand-ink mt-2">Who&apos;s using it most</h3>
      <div className="h-64 mt-4 -ml-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={buckets} layout="vertical">
            <XAxis type="number" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={10} />
            <YAxis dataKey="department" type="category" stroke="var(--brand-ink-soft)" tickLine={false} axisLine={false} fontSize={11} width={100} />
            <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--surface-border)", borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="sessions" radius={[0, 8, 8, 0]}>
              {buckets.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
