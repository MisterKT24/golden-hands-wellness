import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { SessionList, type SessionRow } from "@/components/employee/session-list";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Sessions — Golden Hands" };

export default async function SessionsPage() {
  const user = await requireUser();
  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    orderBy: { scheduledAt: "desc" },
    include: { therapist: { select: { id: true, name: true, avatarUrl: true, rating: true } } },
  });

  const now = new Date();
  const upcoming: SessionRow[] = bookings
    .filter(b => b.status === "CONFIRMED" && b.scheduledAt > now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
    .map(b => ({
      id: b.id,
      scheduledAt: b.scheduledAt.toISOString(),
      durationMin: b.durationMin,
      priceMad: b.priceMad,
      status: b.status as SessionRow["status"],
      therapist: b.therapist,
    }));
  const past: SessionRow[] = bookings
    .filter(b => !(b.status === "CONFIRMED" && b.scheduledAt > now))
    .map(b => ({
      id: b.id,
      scheduledAt: b.scheduledAt.toISOString(),
      durationMin: b.durationMin,
      priceMad: b.priceMad,
      status: b.status as SessionRow["status"],
      therapist: b.therapist,
    }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Sessions</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Your sessions.</h1>
        <p className="mt-3 text-brand-ink-soft">Upcoming bookings and past visits, in one place.</p>
      </div>
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-6">
          <SessionList variant="upcoming" sessions={upcoming} />
        </TabsContent>
        <TabsContent value="past" className="mt-6">
          <SessionList variant="past" sessions={past} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
