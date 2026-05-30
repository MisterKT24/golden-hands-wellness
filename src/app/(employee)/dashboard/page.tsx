import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { StressCard } from "@/components/employee/stress-card";
import { QuickBookCard } from "@/components/employee/quick-book-card";
import { UpcomingSessionCard } from "@/components/employee/upcoming-session-card";
import { MoodTrendCard } from "@/components/employee/mood-trend-card";
import { WellnessStreakCard } from "@/components/employee/wellness-streak-card";
import { AssistantPeekCard } from "@/components/employee/assistant-peek-card";
import { RecentActivityCard } from "@/components/employee/recent-activity-card";
import { currentStreakDays } from "@/lib/insights";
import { formatSessionDate, formatSlotTime } from "@/lib/format";

export const metadata = { title: "Dashboard — Golden Hands" };

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();

  const moodSince = new Date(); moodSince.setDate(moodSince.getDate() - 30);
  const moodEntries = await prisma.moodEntry.findMany({
    where: { userId: user.id, createdAt: { gte: moodSince } },
    orderBy: { createdAt: "asc" },
  });

  const trendSince = new Date(); trendSince.setDate(trendSince.getDate() - 13); trendSince.setHours(0, 0, 0, 0);
  const trendPoints = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(trendSince); d.setDate(trendSince.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const dayEntries = moodEntries.filter(e => new Date(e.createdAt).toISOString().slice(0, 10) === key);
    const stress = dayEntries.length
      ? dayEntries.reduce((a, e) => a + e.stressLevel, 0) / dayEntries.length
      : user.stressLevel;
    const day = d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2);
    return { day, stress: Math.round(stress * 10) / 10 };
  });

  const nextBooking = await prisma.booking.findFirst({
    where: { userId: user.id, status: "CONFIRMED", scheduledAt: { gt: now } },
    orderBy: { scheduledAt: "asc" },
    include: { therapist: { select: { name: true, avatarUrl: true } } },
  });

  const recent = await prisma.booking.findMany({
    where: { userId: user.id, status: "COMPLETED" },
    orderBy: { scheduledAt: "desc" },
    take: 3,
    include: { therapist: { select: { name: true, avatarUrl: true, rating: true } } },
  });

  const horizon = new Date(now); horizon.setDate(now.getDate() + 7);
  const availability = await prisma.availability.findMany({
    where: { date: { gte: now, lte: horizon } },
    orderBy: { date: "asc" },
  });
  let nextSlotLabel = "this week";
  if (availability.length) {
    const a = availability[0];
    const slots = JSON.parse(a.slotsJson) as string[];
    if (slots.length) {
      const [hh, mm] = slots[0].split(":").map(n => parseInt(n, 10));
      const slotDate = new Date(a.date); slotDate.setHours(hh, mm, 0, 0);
      nextSlotLabel = `${formatSessionDate(slotDate)} at ${formatSlotTime(slotDate)}`;
    }
  }

  const suggestion = await prisma.assistantSuggestion.findFirst({
    where: { trigger: user.stressLevel >= 4 ? "high-stress" : user.stressLevel <= 2 ? "midday" : "tired" },
  });

  const streak = currentStreakDays(moodEntries);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Dashboard</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Today.</h1>
        <p className="mt-2 text-brand-ink-soft">A quick view of how you&apos;re doing — and a fast way to do something about it.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        <StressCard stressLevel={user.stressLevel} />
        <QuickBookCard nextSlotLabel={nextSlotLabel} />
        <UpcomingSessionCard
          next={nextBooking ? {
            scheduledAt: nextBooking.scheduledAt,
            durationMin: nextBooking.durationMin,
            therapist: nextBooking.therapist,
          } : null}
        />
        <MoodTrendCard points={trendPoints} />
        <WellnessStreakCard days={streak} />
        <AssistantPeekCard suggestion={suggestion} />
        <RecentActivityCard rows={recent} />
      </div>
    </div>
  );
}
