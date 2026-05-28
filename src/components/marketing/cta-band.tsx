import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Orbs } from "@/components/shared/orbs";

export function CtaBand() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-lavender/20 via-brand-blue/20 to-brand-gold/15 p-10 sm:p-16 text-center">
          <Orbs intensity="soft" />
          <div className="relative">
            <h2 className="font-display text-display-section text-brand-ink">Free your mind, at work.</h2>
            <p className="mt-4 text-brand-ink-soft text-lg max-w-xl mx-auto">Try Golden Hands free for two weeks. Your team will thank you.</p>
            <div className="mt-8 flex justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/sign-up">Book a demo <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
