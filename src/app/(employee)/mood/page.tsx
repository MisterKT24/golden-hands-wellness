import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoodCheckIn } from "@/components/employee/mood-check-in";
import { MoodHeatmap } from "@/components/employee/mood-heatmap";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { bestDayOfWeek, averageStress, currentStreakDays } from "@/lib/insights";

export const metadata = { title: "Mood — Golden Hands" };

export default async function MoodPage() {
  const user = await requireUser();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const entries = await prisma.moodEntry.findMany({
    where: { userId: user.id, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  const best = bestDayOfWeek(entries);
  const avg = averageStress(entries);
  const streak = currentStreakDays(entries);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Mood</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">How are you, today?</h1>
        <p className="mt-3 text-brand-ink-soft">A daily check-in is the smallest habit with the biggest payoff. We&apos;ll surface patterns over time — privately.</p>
      </div>

      <MoodCheckIn />

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Last 30 days</p>
            <h2 className="font-display text-2xl text-brand-ink mt-1">Your mood map</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-brand-ink-soft">
            {["mood-great","mood-good","mood-ok","mood-tired","mood-stressed"].map((c, i) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span className={`h-3 w-3 rounded-sm bg-${c}`} />
                {["Great","Good","Ok","Tired","Stressed"][i]}
              </span>
            ))}
          </div>
        </div>
        <MoodHeatmap entries={entries} />
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Best weekday</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{best ?? "—"}</p>
          <p className="text-sm text-brand-ink-soft mt-2">Based on your last 30 days.</p>
        </Card>
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Average stress</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{avg ?? "—"}<span className="text-base text-brand-ink-soft">/5</span></p>
          <p className="text-sm text-brand-ink-soft mt-2">Lower is calmer.</p>
        </Card>
        <Card className="p-6">
          <p className="text-eyebrow text-brand-ink-soft">Check-in streak</p>
          <p className="font-display text-3xl text-brand-ink mt-2">{streak} {streak === 1 ? "day" : "days"}</p>
          <Badge variant="success" className="mt-2">Keep it going</Badge>
        </Card>
      </div>
    </div>
  );
}
