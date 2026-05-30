import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AssistantSuggestion } from "@prisma/client";

export function AssistantPeekCard({ suggestion }: { suggestion: AssistantSuggestion | null }) {
  return (
    <Card className="p-7 bg-gradient-to-br from-brand-lavender/15 via-surface-raised to-brand-gold/10">
      <p className="text-eyebrow text-brand-lavender-ink inline-flex items-center gap-1">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> Wellness assistant
      </p>
      <p className="font-display text-xl text-brand-ink mt-3">{suggestion?.title ?? "Take a deep breath."}</p>
      <p className="mt-2 text-sm text-brand-ink-soft leading-relaxed">{suggestion?.body ?? "Inhale 4, hold 7, exhale 8. Repeat three times."}</p>
      <Link href="/assistant" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-lavender-ink hover:underline">
        Open assistant <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </Card>
  );
}
