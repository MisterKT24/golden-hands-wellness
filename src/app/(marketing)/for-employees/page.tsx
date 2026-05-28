import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";
import { Clock, Calendar, Sparkles, Heart } from "lucide-react";

export const metadata = { title: "For employees — Golden Hands Wellness" };

const benefits = [
  { icon: Clock,    title: "30-minute reset",    body: "Slip in a session between meetings. The therapist comes to your office." },
  { icon: Calendar, title: "Book in seconds",    body: "Four taps. Pick a duration, pick a time, confirm. That's the whole flow." },
  { icon: Sparkles, title: "Personal assistant", body: "Get suggestions tuned to your stress trends. Small habits, real results." },
  { icon: Heart,    title: "Track how you feel", body: "Quick daily mood check-ins build a clear picture over time. Your data, private." },
];

export default function ForEmployeesPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="strong" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-16 text-center">
          <span className="text-eyebrow text-brand-lavender-ink">For employees</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Relax at work.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">Professional Office Massage on demand. Built around your day, your team, your stress level.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-6">
          {benefits.map(b => (
            <Card key={b.title} className="p-8 flex gap-5">
              <div className="h-12 w-12 rounded-2xl bg-brand-lavender/15 grid place-items-center shrink-0">
                <b.icon className="h-5 w-5 text-brand-lavender-ink" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-display text-2xl text-brand-ink">{b.title}</h3>
                <p className="mt-2 text-brand-ink-soft">{b.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-24 bg-surface-sunken/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <h2 className="font-display text-display-section text-brand-ink">Ask your HR about Golden Hands.</h2>
          <p className="mt-4 text-brand-ink-soft text-lg">If your company offers it, you get access automatically. If not, we&apos;ll help you make the case — send the team a link.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Button asChild>
              <Link href="/sign-up">Check if you have access</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/for-companies">Share with HR</Link>
            </Button>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
