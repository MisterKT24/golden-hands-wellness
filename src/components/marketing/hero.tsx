"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Orbs } from "@/components/shared/orbs";
import { DashboardPeek } from "./dashboard-peek";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Orbs intensity="strong" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-28 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block text-eyebrow text-brand-lavender-ink mb-6">Wellness, reimagined</span>
          <h1 className="font-display text-display-hero text-brand-ink">
            Care your team<br />can feel.
          </h1>
          <p className="mt-6 text-lg text-brand-ink-soft max-w-md">
            Professional massage services delivered directly to you. Reduce burnout, boost retention, give your team something they actually feel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/sign-up">Start free trial <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/pricing">See pricing</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm text-brand-ink-soft/80">
            <span className="font-semibold text-brand-ink">180 MAD</span> for 30 min · <span className="font-semibold text-brand-ink">300 MAD</span> for 60 min
          </p>
        </motion.div>
        <div className="flex justify-center lg:justify-end">
          <DashboardPeek />
        </div>
      </div>
    </section>
  );
}
