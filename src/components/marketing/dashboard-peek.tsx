"use client";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function DashboardPeek() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: -5 }}
      animate={{ opacity: 1, y: 0, rotate: -3 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="relative w-full max-w-[420px]"
    >
      <Card className="p-5 shadow-lift bg-surface-raised">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-eyebrow text-brand-ink-soft">Your team this week</p>
            <p className="font-display text-2xl text-brand-ink mt-1">42 sessions</p>
          </div>
          <Badge variant="success" className="gap-1"><TrendingUp className="h-3 w-3" /> +18%</Badge>
        </div>
        <div className="h-24 rounded-2xl bg-gradient-to-tr from-brand-lavender/15 via-brand-blue/20 to-brand-gold/10 mb-4 relative overflow-hidden">
          <svg viewBox="0 0 200 80" className="absolute inset-0 w-full h-full">
            <path d="M0,60 Q30,40 60,45 T120,30 T200,20" stroke="var(--brand-lavender)" strokeWidth="2" fill="none" />
            <path d="M0,60 Q30,40 60,45 T120,30 T200,20 L200,80 L0,80 Z" fill="url(#g)" opacity="0.3" />
            <defs>
              <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-lavender)" />
                <stop offset="100%" stopColor="var(--brand-lavender)" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-gold/15 border border-brand-gold/30">
          <div className="h-9 w-9 rounded-full bg-brand-gold/40 grid place-items-center">
            <Sparkles className="h-4 w-4 text-brand-gold-ink" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-brand-ink">Stress is down 18%</p>
            <p className="text-xs text-brand-ink-soft">Across Engineering this week</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
