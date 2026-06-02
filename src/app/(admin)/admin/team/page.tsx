import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatSessionDate } from "@/lib/format";
import { averageStress, type InsightEntry } from "@/lib/insights";
import { TeamTable, type TeamRow } from "@/components/admin/team-table";
import type { EmployeeDetail } from "@/components/admin/employee-detail-drawer";

async function fetchDetail(id: string): Promise<EmployeeDetail | null> {
  "use server";
  const admin = await requireAdmin();
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.companyId !== admin.companyId) return null;
  const bookings = await prisma.booking.findMany({ where: { userId: id } });
  const completedSessions = bookings.filter(b => b.status === "COMPLETED").length;
  const cancelledSessions = bookings.filter(b => b.status === "CANCELLED").length;
  const since = new Date(); since.setDate(since.getDate() - 30);
  const moods = await prisma.moodEntry.findMany({ where: { userId: id, createdAt: { gte: since } } });
  const moodEntries: InsightEntry[] = moods.map(m => ({ mood: m.mood, stressLevel: m.stressLevel, createdAt: m.createdAt }));
  return {
    id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl,
    department: user.department, jobTitle: user.jobTitle, stressLevel: user.stressLevel,
    totalSessions: bookings.length,
    completedSessions, cancelledSessions,
    averageStress30d: averageStress(moodEntries),
  };
}

export const metadata = { title: "Team — Golden Hands Admin" };

export default async function AdminTeamPage() {
  const admin = await requireAdmin();
  const users = await prisma.user.findMany({
    where: { companyId: admin.companyId, role: "EMPLOYEE" },
    orderBy: { name: "asc" },
  });
  const userIds = users.map(u => u.id);
  const bookings = await prisma.booking.findMany({
    where: { userId: { in: userIds } },
    orderBy: { scheduledAt: "desc" },
  });
  const byUser = new Map<string, typeof bookings>();
  for (const b of bookings) {
    const arr = byUser.get(b.userId) ?? [];
    arr.push(b);
    byUser.set(b.userId, arr);
  }
  const rows: TeamRow[] = users.map(u => {
    const list = byUser.get(u.id) ?? [];
    const last = list[0];
    return {
      id: u.id, name: u.name, avatarUrl: u.avatarUrl, department: u.department, jobTitle: u.jobTitle,
      stressLevel: u.stressLevel,
      totalSessions: list.length,
      lastSessionAt: last ? formatSessionDate(last.scheduledAt) : null,
    };
  });
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-gold-ink">Team</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Your people.</h1>
        <p className="mt-2 text-brand-ink-soft">Filter, search, and open a row to see aggregate engagement.</p>
      </div>
      <TeamTable rows={rows} detail={fetchDetail} />
    </div>
  );
}
