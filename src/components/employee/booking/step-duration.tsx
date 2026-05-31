"use client";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Choice = 30 | 60;

export function StepDuration({
  value, onChange, onBack, onContinue,
}: {
  value: Choice | null;
  onChange: (d: Choice) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-display-section text-brand-ink">How long?</h1>
        <p className="mt-2 text-brand-ink-soft">Pick the duration that fits your day.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <DurationOption value={30} price={180} active={value === 30} onClick={() => onChange(30)}>
          A focused reset between meetings.
        </DurationOption>
        <DurationOption value={60} price={300} active={value === 60} onClick={() => onChange(60)}>
          A full unwind to release tension.
        </DurationOption>
      </div>
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack} className="gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button size="lg" onClick={onContinue} disabled={!value} className="gap-2">Continue <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

function DurationOption({
  value, price, active, onClick, children,
}: { value: Choice; price: number; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "p-8 cursor-pointer transition relative",
        active ? "ring-2 ring-brand-lavender shadow-glow-lavender" : "hover:-translate-y-1 hover:shadow-lift",
      )}
    >
      <p className="text-eyebrow text-brand-ink-soft">{value === 30 ? "Quick reset" : "Full session"}</p>
      <p className="font-display text-display-card text-brand-ink mt-3">{value} min</p>
      <p className="text-brand-ink-soft text-sm mt-2 leading-relaxed">{children}</p>
      <p className="mt-6 font-semibold text-brand-ink">{price} MAD</p>
    </Card>
  );
}
