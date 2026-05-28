import { PricingCards } from "@/components/marketing/pricing-cards";
import { PricingComparisonTable } from "@/components/marketing/pricing-comparison-table";
import { FAQ } from "@/components/marketing/faq";
import { CtaBand } from "@/components/marketing/cta-band";
import { Orbs } from "@/components/shared/orbs";

export const metadata = { title: "Pricing — Golden Hands Wellness" };

export default function PricingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-16 text-center">
          <span className="text-eyebrow text-brand-lavender-ink">Pricing</span>
          <h1 className="font-display text-display-hero text-brand-ink mt-3">Simple, transparent pricing.</h1>
          <p className="mt-6 text-brand-ink-soft text-lg">180 MAD for 30 min · 300 MAD for 60 min. Team plans from 6,500 MAD/month.</p>
        </div>
      </section>
      <section className="py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PricingCards />
        </div>
      </section>
      <PricingComparisonTable />
      <FAQ />
      <CtaBand />
    </>
  );
}
