import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";
import { TrendingDown, Users, Heart } from "lucide-react";

export const metadata = { title: "For companies — Golden Hands Wellness" };

const stats = [
  { icon: TrendingDown, num: "23%", label: "Lower turnover among teams using workplace wellness programs" },
  { icon: Users,        num: "3.8x", label: "More likely to recommend their workplace as a great place to work" },
  { icon: Heart,        num: "41%",  label: "Reduction in self-reported stress after eight weeks of regular sessions" },
];

export default function ForCompaniesPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-12 text-center">
          <span className="text-eyebrow text-brand-gold-ink">For companies</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Reduce burnout. Boost retention.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">Professional massage services delivered directly to you. Built for HR teams who care about engagement and wellbeing.</p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-3 gap-6">
          {stats.map(s => (
            <Card key={s.label} className="p-8">
              <s.icon className="h-6 w-6 text-brand-lavender-ink mb-4" strokeWidth={1.5} />
              <p className="font-display text-5xl text-brand-ink">{s.num}</p>
              <p className="mt-3 text-brand-ink-soft text-sm leading-relaxed">{s.label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-24 bg-surface-sunken/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-display-section text-brand-ink">Talk to sales</h2>
            <p className="mt-4 text-brand-ink-soft">Tell us about your team and we&apos;ll get back within one business day.</p>
          </div>
          <Card className="p-8">
            <form className="grid gap-5">
              <div>
                <Label htmlFor="name">Your name</Label>
                <Input id="name" placeholder="Karim Tazi" />
              </div>
              <div>
                <Label htmlFor="email">Work email</Label>
                <Input id="email" type="email" placeholder="karim@yourcompany.co" />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input id="company" placeholder="Atlas Labs" />
              </div>
              <div>
                <Label htmlFor="size">Team size</Label>
                <Input id="size" placeholder="25 employees" />
              </div>
              <Button type="button" className="w-full">Request a demo</Button>
            </form>
          </Card>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="gold">Plans</Badge>
            <h2 className="font-display text-display-section text-brand-ink mt-3">Pricing built for teams.</h2>
          </div>
          <PricingCards />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
