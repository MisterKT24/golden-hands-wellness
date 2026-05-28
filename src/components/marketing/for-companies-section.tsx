import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ForCompaniesSection() {
  return (
    <section className="py-24 bg-surface-sunken/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-eyebrow text-brand-gold-ink">For companies</span>
          <h2 className="font-display text-display-section text-brand-ink mt-3">See burnout before it hits.</h2>
          <p className="mt-4 text-brand-ink-soft text-lg">A wellness dashboard built for HR. Anonymous trends, team-level engagement, monthly reports — no guesswork.</p>
          <ul className="mt-8 space-y-3">
            {["Anonymous stress and mood analytics", "Department-level engagement", "Monthly wellness reports", "Predictable per-team pricing in MAD"].map(s => (
              <li key={s} className="flex items-start gap-3 text-brand-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-lavender shrink-0" />{s}
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-eyebrow text-brand-ink-soft">Avg. stress level</p>
              <p className="font-display text-5xl text-brand-ink mt-1">2.4<span className="text-2xl text-brand-ink-soft">/5</span></p>
            </div>
            <Badge variant="success">↓ 0.6 this month</Badge>
          </div>
          <div className="h-44 rounded-2xl bg-gradient-to-tr from-brand-lavender/15 via-brand-blue/20 to-brand-gold/10 relative overflow-hidden">
            <svg viewBox="0 0 300 120" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path d="M0,80 Q40,60 80,65 T160,55 T240,40 T300,30" stroke="var(--brand-lavender)" strokeWidth="2.5" fill="none" />
              {[0,1,2,3,4,5,6].map(i => (
                <circle key={i} cx={i * 50} cy={80 - i * 7 + (i%2===0?5:0)} r="3" fill="var(--brand-lavender)" />
              ))}
            </svg>
          </div>
        </Card>
      </div>
    </section>
  );
}
