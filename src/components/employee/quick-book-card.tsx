import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function QuickBookCard({ nextSlotLabel }: { nextSlotLabel: string }) {
  return (
    <Card className="p-7 ring-2 ring-brand-gold/40 shadow-glow-gold relative overflow-hidden">
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-brand-gold/20 blur-2xl pointer-events-none" />
      <div className="relative">
        <p className="text-eyebrow text-brand-gold-ink inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} /> Quick book
        </p>
        <p className="font-display text-2xl text-brand-ink mt-3 leading-snug">Take a 30-minute reset.</p>
        <p className="text-sm text-brand-ink-soft mt-2">Next available slot: <span className="text-brand-ink font-medium">{nextSlotLabel}</span></p>
        <Button asChild variant="gold" className="mt-5 w-full">
          <Link href="/book">Book a Massage <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    </Card>
  );
}
