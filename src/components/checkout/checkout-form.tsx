"use client";
import { useState } from "react";
import Link from "next/link";
import { Lock, Check, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { apiPost } from "@/lib/api-client";
import { formatMad } from "@/lib/format";

type Props = {
  planSlug: string;
  planName: string;
  priceLabel: string;
  amountMad: number | null;
};

export function CheckoutForm({ planSlug, planName, priceLabel, amountMad }: Props) {
  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [country, setCountry] = useState("MA");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const canPay = card.trim() && exp.trim() && cvc.trim() && !processing;

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!canPay) return;
    setProcessing(true);
    try {
      const data = await apiPost<{ confirmationId: string }>(`/api/checkout/${planSlug}`, {});
      setDone(data.confirmationId);
    } catch {
      setProcessing(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="p-8 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
            className="mx-auto h-16 w-16 rounded-full bg-status-success/20 grid place-items-center"
          >
            <Check className="h-8 w-8 text-status-success" strokeWidth={2} />
          </motion.div>
          <h2 className="font-display text-display-card text-brand-ink mt-5">You&apos;re all set.</h2>
          <p className="mt-2 text-brand-ink-soft text-sm">
            {planName} is active. Confirmation <span className="font-mono text-brand-ink">{done}</span>.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild><Link href="/dashboard">Go to dashboard</Link></Button>
            <Button asChild variant="secondary"><Link href="/">Back to home</Link></Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <Card className="p-8">
      <form onSubmit={pay} className="space-y-5">
        <div>
          <Label htmlFor="card">Card number</Label>
          <div className="relative">
            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-ink-soft" strokeWidth={1.5} />
            <Input id="card" inputMode="numeric" placeholder="4242 4242 4242 4242" value={card} onChange={e => setCard(e.target.value)} className="pl-11" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="exp">Expiry</Label>
            <Input id="exp" placeholder="MM / YY" value={exp} onChange={e => setExp(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cvc">CVC</Label>
            <Input id="cvc" inputMode="numeric" placeholder="123" value={cvc} onChange={e => setCvc(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <select
            id="country" value={country} onChange={e => setCountry(e.target.value)}
            className="h-11 w-full rounded-2xl bg-surface-sunken border border-transparent px-4 text-[15px] text-brand-ink focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20"
          >
            <option value="MA">Morocco</option>
            <option value="FR">France</option>
            <option value="ES">Spain</option>
            <option value="US">United States</option>
          </select>
        </div>
        <Button type="submit" className="w-full gap-2" disabled={!canPay}>
          {processing ? "Processing…" : <><Lock className="h-4 w-4" strokeWidth={1.5} /> Pay {amountMad ? formatMad(amountMad) : priceLabel}</>}
        </Button>
        <p className="text-xs text-brand-ink-soft/70 text-center inline-flex items-center gap-1 justify-center w-full">
          <Lock className="h-3 w-3" strokeWidth={1.5} /> Secured by Golden Hands · This is a demo. No card is charged.
        </p>
      </form>
    </Card>
  );
}
