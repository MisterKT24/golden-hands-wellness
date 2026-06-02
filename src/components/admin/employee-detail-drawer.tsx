"use client";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { StressMeter } from "@/components/employee/stress-meter";

export type EmployeeDetail = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  department: string | null;
  jobTitle: string | null;
  stressLevel: number;
  totalSessions: number;
  completedSessions: number;
  cancelledSessions: number;
  averageStress30d: number | null;
};

export function EmployeeDetailDrawer({
  open, detail, onClose,
}: { open: boolean; detail: EmployeeDetail | null; onClose: () => void }) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="space-y-6">
        {detail && (
          <>
            <div className="flex items-center gap-4">
              <Avatar src={detail.avatarUrl} name={detail.name} size={64} />
              <div>
                <p className="font-display text-xl text-brand-ink">{detail.name}</p>
                <p className="text-sm text-brand-ink-soft">{detail.jobTitle ?? "—"}</p>
                <p className="text-xs text-brand-ink-soft mt-0.5">{detail.email}</p>
              </div>
            </div>
            <div>
              <p className="text-eyebrow text-brand-ink-soft mb-2">Current stress</p>
              <StressMeter level={detail.stressLevel} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Total"      value={detail.totalSessions} />
              <Stat label="Completed"  value={detail.completedSessions} />
              <Stat label="Cancelled"  value={detail.cancelledSessions} />
            </div>
            <div>
              <p className="text-eyebrow text-brand-ink-soft mb-2">Last 30 days</p>
              <p className="text-sm text-brand-ink">Average stress: <span className="font-semibold">{detail.averageStress30d ?? "—"}</span></p>
            </div>
            <Badge variant="outline">Data is aggregated. Notes and full mood history stay private.</Badge>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-surface-sunken px-4 py-3">
      <p className="text-xs text-brand-ink-soft">{label}</p>
      <p className="font-display text-2xl text-brand-ink">{value}</p>
    </div>
  );
}
