import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AssistantThread } from "@/components/employee/assistant/assistant-thread";

export const metadata = { title: "Assistant — Golden Hands" };

export default async function AssistantPage() {
  const user = await requireUser();
  const suggestions = await prisma.assistantSuggestion.findMany({ take: 4 });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-eyebrow text-brand-lavender-ink">Wellness assistant</p>
        <h1 className="font-display text-display-section text-brand-ink mt-2">Small habits, big shifts.</h1>
        <p className="mt-3 text-brand-ink-soft">Tell me how you&apos;re feeling and I&apos;ll suggest something that fits your day.</p>
      </div>

      <AssistantThread userName={user.name} />

      <div>
        <p className="text-eyebrow text-brand-ink-soft mb-3">Quick ideas</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {suggestions.map(s => (
            <Card key={s.id} className="p-5">
              <Badge variant="lavender" className="mb-2 capitalize">{s.category}</Badge>
              <p className="font-medium text-brand-ink">{s.title}</p>
              <p className="mt-1 text-sm text-brand-ink-soft leading-relaxed">{s.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
