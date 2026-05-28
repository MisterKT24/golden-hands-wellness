import { Hero } from "@/components/marketing/hero";
import { TrustedBy } from "@/components/marketing/trusted-by";
import { ForEmployeesSection } from "@/components/marketing/for-employees-section";
import { ForCompaniesSection } from "@/components/marketing/for-companies-section";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { Testimonials } from "@/components/marketing/testimonials";
import { FAQ } from "@/components/marketing/faq";
import { CtaBand } from "@/components/marketing/cta-band";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustedBy />
      <ForEmployeesSection />
      <ForCompaniesSection />
      <HowItWorks />
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <span className="text-eyebrow text-brand-gold-ink">Pricing</span>
            <h2 className="font-display text-display-section text-brand-ink mt-3">Simple, transparent pricing.</h2>
            <p className="mt-4 text-brand-ink-soft text-lg">180 MAD for 30 min · 300 MAD for 60 min. Team plans from 6,500 MAD/month.</p>
          </div>
          <PricingCards />
        </div>
      </section>
      <Testimonials />
      <FAQ />
      <CtaBand />
    </>
  );
}
