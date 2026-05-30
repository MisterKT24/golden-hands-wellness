import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Assistant — Golden Hands" };

export default async function AssistantPage() {
  await requireUser();
  const suggestions = await prisma.assistantSuggestion.findMany({ take: 4 });
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Wellness assistant</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Small habits, big shifts.</h1>
        <p className="mt-3 text-brand-ink-soft">Personalized suggestions based on your stress trends. Full chat coming soon.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {suggestions.map(s => (
          <Card key={s.id} className="p-6">
            <Badge variant="lavender" className="mb-3 capitalize">{s.category}</Badge>
            <p className="font-display text-xl text-brand-ink">{s.title}</p>
            <p className="mt-2 text-sm text-brand-ink-soft leading-relaxed">{s.body}</p>
          </Card>
        ))}
      </div>
      <Card className="p-8 text-center bg-surface-sunken/40">
        <Sparkles className="h-6 w-6 text-brand-lavender-ink mx-auto" strokeWidth={1.5} />
        <p className="mt-3 font-display text-xl text-brand-ink">Chat ships in phase 5.</p>
        <p className="mt-2 text-sm text-brand-ink-soft">For now, the suggestions above rotate based on your trends.</p>
      </Card>
    </div>
  );
}
