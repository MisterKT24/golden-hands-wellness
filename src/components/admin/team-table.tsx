"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { StressMeter } from "@/components/employee/stress-meter";
import { EmployeeDetailDrawer, type EmployeeDetail } from "./employee-detail-drawer";

export type TeamRow = {
  id: string;
  name: string;
  avatarUrl: string | null;
  department: string | null;
  jobTitle: string | null;
  stressLevel: number;
  totalSessions: number;
  lastSessionAt: string | null;
};

export function TeamTable({ rows, detail }: { rows: TeamRow[]; detail: (id: string) => Promise<EmployeeDetail | null> }) {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<string>("all");
  const [stress, setStress] = useState<string>("any");
  const [selected, setSelected] = useState<EmployeeDetail | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(rows.map(r => r.department).filter((d): d is string => !!d))).sort(),
    [rows],
  );

  const filtered = rows.filter(r => {
    if (dept !== "all" && r.department !== dept) return false;
    if (stress === "high" && r.stressLevel < 4) return false;
    if (stress === "low" && r.stressLevel > 2) return false;
    if (query && !r.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  async function openRow(id: string) {
    const d = await detail(id);
    if (d) setSelected(d);
  }

  return (
    <>
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input placeholder="Search by name" value={query} onChange={e => setQuery(e.target.value)} className="pl-11" />
          </div>
          <select
            value={dept} onChange={e => setDept(e.target.value)}
            className="h-11 px-4 rounded-2xl bg-surface-sunken border border-transparent text-sm text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="all">All departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={stress} onChange={e => setStress(e.target.value)}
            className="h-11 px-4 rounded-2xl bg-surface-sunken border border-transparent text-sm text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="any">Any stress level</option>
            <option value="high">High (4–5)</option>
            <option value="low">Low (1–2)</option>
          </select>
        </div>

        <div className="overflow-x-auto -mx-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-eyebrow text-brand-ink-soft">
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 w-44">Stress</th>
                <th className="px-4 py-3">Sessions</th>
                <th className="px-4 py-3">Last</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr
                  key={r.id}
                  className="border-t border-surface-border hover:bg-surface-sunken/50 cursor-pointer"
                  onClick={() => openRow(r.id)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={r.avatarUrl} name={r.name} size={36} />
                      <div>
                        <p className="font-medium text-brand-ink">{r.name}</p>
                        <p className="text-xs text-brand-ink-soft">{r.jobTitle ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-brand-ink-soft">{r.department ?? "—"}</td>
                  <td className="px-4 py-3"><StressMeter level={r.stressLevel} /></td>
                  <td className="px-4 py-3 text-brand-ink">{r.totalSessions}</td>
                  <td className="px-4 py-3 text-brand-ink-soft">{r.lastSessionAt ?? "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-brand-ink-soft">No matches.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-brand-ink-soft">{filtered.length} of {rows.length} employees</p>
      </Card>

      <EmployeeDetailDrawer open={selected !== null} detail={selected} onClose={() => setSelected(null)} />
    </>
  );
}
