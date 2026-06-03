import { notFound } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { Logo } from "@/components/shared/logo";
import { Orbs } from "@/components/shared/orbs";
import { Card } from "@/components/ui/card";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { formatMad } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  return { title: `Checkout — ${found?.name ?? "Plan"} · Golden Hands` };
}

export default async function CheckoutPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const found = await prisma.plan.findUnique({ where: { slug: plan } });
  if (!found) notFound();

  const priceLabel = found.priceMad == null ? "Custom" : formatMad(found.priceMad);
  const intervalLabel = found.interval === "month" ? "per month" : found.interval === "session" ? "per session" : "";
  const features = found.features.split("\n").filter(Boolean);

  return (
    <div className="min-h-screen bg-surface-base">
      <header className="border-b border-surface-border">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 flex items-center justify-between">
          <Logo />
          <Link href="/pricing" className="text-sm text-brand-ink-soft hover:text-brand-ink transition">← Back to pricing</Link>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <Orbs intensity="soft" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 py-12 grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-eyebrow text-brand-lavender-ink">Checkout</p>
            <h1 className="font-display text-display-section text-brand-ink mt-2">{found.name}</h1>
            <p className="mt-2 text-brand-ink-soft">
              <span className="font-display text-3xl text-brand-ink">{priceLabel}</span>
              {intervalLabel && <span className="text-sm text-brand-ink-soft ml-2">{intervalLabel}</span>}
            </p>
            <Card className="mt-6 p-6">
              <p className="text-eyebrow text-brand-ink-soft mb-3">What&apos;s included</p>
              <ul className="space-y-2">
                {features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-brand-ink-soft">
                    <Check className="h-4 w-4 text-status-success mt-0.5 shrink-0" strokeWidth={1.5} /> {f}
                  </li>
                ))}
              </ul>
            </Card>
            <p className="mt-4 text-xs text-brand-ink-soft/70">
              Two-week free trial included. You can cancel anytime before it ends.
            </p>
          </div>

          <CheckoutForm
            planSlug={found.slug}
            planName={found.name}
            priceLabel={priceLabel}
            amountMad={found.priceMad}
          />
        </div>
      </main>
    </div>
  );
}
