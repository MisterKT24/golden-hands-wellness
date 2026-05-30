import Link from "next/link";
import { Star, Globe } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import type { Therapist } from "@prisma/client";

export function TherapistCard({ therapist }: { therapist: Therapist }) {
  return (
    <Link href={`/therapists/${therapist.id}`}>
      <Card className="p-6 hover:shadow-lift hover:-translate-y-1 transition">
        <div className="flex items-center gap-4">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={64} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-brand-ink">{therapist.name}</p>
            <p className="text-sm text-brand-ink-soft mt-0.5 flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-brand-gold-ink fill-current" /> {therapist.rating} <span className="text-brand-ink-soft/70">({therapist.reviewCount})</span>
              </span>
              <span>{therapist.yearsExperience} yrs</span>
            </p>
            <p className="text-xs text-brand-ink-soft mt-2 inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" strokeWidth={1.5} /> {therapist.languages}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-brand-ink-soft line-clamp-2">{therapist.bio}</p>
      </Card>
    </Link>
  );
}
