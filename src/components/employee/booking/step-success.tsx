"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { formatSessionDate, formatSlotTime, formatDuration, formatMad } from "@/lib/format";

type Props = {
  scheduledAt: Date;
  durationMin: 30 | 60;
  therapist: { name: string; avatarUrl: string };
};

export function StepSuccess({ scheduledAt, durationMin, therapist }: Props) {
  const priceMad = durationMin === 30 ? 180 : 300;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 text-center max-w-lg mx-auto"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
        className="mx-auto h-20 w-20 rounded-full bg-status-success/20 grid place-items-center"
      >
        <Check className="h-9 w-9 text-status-success" strokeWidth={2} />
      </motion.div>
      <div>
        <h1 className="font-display text-display-section text-brand-ink">You&apos;re booked.</h1>
        <p className="mt-2 text-brand-ink-soft">We&apos;ll see you at the office. A confirmation appears in your sessions list.</p>
      </div>
      <Card className="p-6 text-left space-y-3">
        <div className="flex items-center gap-3">
          <Avatar src={therapist.avatarUrl} name={therapist.name} size={48} />
          <div>
            <p className="font-semibold text-brand-ink">{therapist.name}</p>
            <p className="text-sm text-brand-ink-soft">{formatSessionDate(scheduledAt)} · {formatSlotTime(scheduledAt)} · {formatDuration(durationMin)} · {formatMad(priceMad)}</p>
          </div>
        </div>
      </Card>
      <div className="flex justify-center gap-3">
        <Button asChild size="lg"><Link href="/sessions">View in sessions</Link></Button>
        <Button asChild variant="secondary" size="lg"><Link href="/dashboard">Back to dashboard</Link></Button>
      </div>
    </motion.div>
  );
}
