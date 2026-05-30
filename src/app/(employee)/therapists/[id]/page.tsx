import { notFound } from "next/navigation";
import { Star, Globe, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { prisma } from "@/lib/db";
import { formatSessionDate } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await prisma.therapist.findUnique({ where: { id }, select: { name: true } });
  return { title: `${t?.name ?? "Therapist"} — Golden Hands` };
}

export default async function TherapistProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const therapist = await prisma.therapist.findUnique({ where: { id } });
  if (!therapist) notFound();

  const reviews = await prisma.review.findMany({
    where: { therapistId: id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Card className="p-8">
        <div className="flex flex-wrap items-start gap-6">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={96} />
          <div className="flex-1 min-w-[16rem]">
            <h1 className="font-display text-3xl text-brand-ink">{therapist.name}</h1>
            <p className="mt-2 text-sm text-brand-ink-soft flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 text-brand-gold-ink fill-current" /> {therapist.rating} <span className="text-brand-ink-soft/70">({therapist.reviewCount} reviews)</span></span>
              <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" strokeWidth={1.5} /> {therapist.yearsExperience} years</span>
              <span className="inline-flex items-center gap-1"><Globe className="h-4 w-4" strokeWidth={1.5} /> {therapist.languages}</span>
            </p>
            <p className="mt-4 text-brand-ink leading-relaxed">{therapist.bio}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="lavender">Office sessions</Badge>
              <Badge variant="outline">{therapist.languages.split(",").length} languages</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <p className="text-eyebrow text-brand-lavender-ink mb-4">Recent reviews</p>
        {reviews.length === 0 ? (
          <Card className="p-8 text-center text-brand-ink-soft">No reviews yet.</Card>
        ) : (
          <ul className="space-y-3">
            {reviews.map(r => (
              <li key={r.id}>
                <Card className="p-5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 text-sm text-brand-gold-ink">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                    <span className="text-xs text-brand-ink-soft">{formatSessionDate(r.createdAt)}</span>
                  </div>
                  <p className="text-sm text-brand-ink leading-relaxed">{r.comment ?? "Great session."}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
