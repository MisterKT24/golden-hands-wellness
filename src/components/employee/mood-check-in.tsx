"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiPost } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const CHIPS = [
  { mood: "GREAT",    emoji: "😄", label: "Great",    stress: 1, ring: "ring-mood-great" },
  { mood: "GOOD",     emoji: "🙂", label: "Good",     stress: 2, ring: "ring-mood-good" },
  { mood: "OK",       emoji: "😐", label: "Ok",       stress: 3, ring: "ring-mood-ok" },
  { mood: "TIRED",    emoji: "😴", label: "Tired",    stress: 4, ring: "ring-mood-tired" },
  { mood: "STRESSED", emoji: "😣", label: "Stressed", stress: 5, ring: "ring-mood-stressed" },
] as const;

export function MoodCheckIn() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [picked, setPicked] = useState<typeof CHIPS[number] | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function save() {
    if (!picked) return;
    setSubmitting(true);
    try {
      await apiPost("/api/mood", { mood: picked.mood, stressLevel: picked.stress, note });
      setPicked(null); setNote("");
      startTransition(() => router.refresh());
    } finally { setSubmitting(false); }
  }

  return (
    <Card className="p-6">
      <p className="text-eyebrow text-brand-ink-soft mb-3">How are you feeling?</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {CHIPS.map(c => (
          <button
            key={c.mood}
            type="button"
            onClick={() => setPicked(c)}
            className={cn(
              "h-12 px-4 rounded-full flex items-center gap-2 text-sm font-medium transition border",
              picked?.mood === c.mood
                ? `${c.ring} ring-2 ring-offset-2 ring-offset-surface-raised border-transparent bg-surface-sunken`
                : "border-surface-border hover:bg-surface-sunken/60",
            )}
            aria-pressed={picked?.mood === c.mood}
          >
            <span className="text-lg">{c.emoji}</span> {c.label}
          </button>
        ))}
      </div>
      {picked && (
        <div className="space-y-3">
          <Input
            placeholder="Add a note (optional)"
            value={note}
            onChange={e => setNote(e.target.value)}
            maxLength={280}
          />
          <Button onClick={save} disabled={submitting || pending} className="w-full">
            {submitting ? "Saving..." : `Save — ${picked.label}`}
          </Button>
        </div>
      )}
    </Card>
  );
}
