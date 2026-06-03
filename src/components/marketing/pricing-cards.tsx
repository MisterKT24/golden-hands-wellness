import Link from "next/link";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/format";
import { cn } from "@/lib/cn";

export async function PricingCards() {
  const plans = await prisma.plan.findMany({ orderBy: { id: "asc" } });
  const session30 = plans.find(p => p.slug === "per-session-30")!;
  const session60 = plans.find(p => p.slug === "per-session-60")!;
  const team       = plans.find(p => p.slug === "team")!;
  const enterprise = plans.find(p => p.slug === "enterprise")!;

  return (
    <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
      <PriceCard
        name="Pay per session"
        priceLabel="180 / 300 MAD"
        sublabel={`${formatMad(session30.priceMad ?? 0)} for 30 min · ${formatMad(session60.priceMad ?? 0)} for 60 min`}
        features={["Professional Office Massage", "Therapist comes to you", "No commitment, no minimum"]}
        ctaLabel="Get started"
        ctaHref="/sign-up"
      />
      <PriceCard
        highlighted
        name="Team Plan"
        priceLabel={formatMad(team.priceMad ?? 0)}
        sublabel="per month, up to 25 employees"
        features={team.features.split("\n")}
        ctaLabel="Start free trial"
        ctaHref="/checkout/team"
      />
      <PriceCard
        name="Enterprise"
        priceLabel="Custom"
        sublabel="Unlimited employees · SSO · SLA"
        features={enterprise.features.split("\n")}
        ctaLabel="Talk to sales"
        ctaHref="/for-companies"
      />
    </div>
  );
}

function PriceCard({
  name, priceLabel, sublabel, features, ctaLabel, ctaHref, highlighted = false,
}: {
  name: string; priceLabel: string; sublabel: string;
  features: string[]; ctaLabel: string; ctaHref: string; highlighted?: boolean;
}) {
  return (
    <Card className={cn(
      "p-8 flex flex-col relative",
      highlighted && "ring-2 ring-brand-gold shadow-glow-gold",
    )}>
      {highlighted && (
        <Badge variant="gold" className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>
      )}
      <h3 className="font-semibold text-brand-ink">{name}</h3>
      <div className="mt-4 mb-2">
        <span className="font-display text-display-card text-brand-ink">{priceLabel}</span>
      </div>
      <p className="text-sm text-brand-ink-soft mb-6">{sublabel}</p>
      <ul className="space-y-2 mb-8 text-sm">
        {features.map(f => (
          <li key={f} className="flex items-start gap-2 text-brand-ink-soft">
            <Check className="h-4 w-4 text-status-success mt-0.5 shrink-0" strokeWidth={1.5} /> {f}
          </li>
        ))}
      </ul>
      <Button asChild variant={highlighted ? "gold" : "secondary"} className="mt-auto w-full">
        <Link href={ctaHref}>{ctaLabel}</Link>
      </Button>
    </Card>
  );
}
