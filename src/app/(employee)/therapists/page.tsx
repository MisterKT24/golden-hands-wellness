import { prisma } from "@/lib/db";
import { TherapistCard } from "@/components/employee/therapist-card";

export const metadata = { title: "Therapists — Golden Hands" };

export default async function TherapistsPage() {
  const therapists = await prisma.therapist.findMany({
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
  });
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Therapists</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Meet the team.</h1>
        <p className="mt-3 text-brand-ink-soft">Professional therapists who come to your office. Bookings auto-match the best fit for your time slot.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {therapists.map(t => <TherapistCard key={t.id} therapist={t} />)}
      </div>
    </div>
  );
}
