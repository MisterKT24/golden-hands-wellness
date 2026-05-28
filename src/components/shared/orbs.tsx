"use client";
import { cn } from "@/lib/cn";

export function Orbs({ className, intensity = "soft" }: { className?: string; intensity?: "soft" | "strong" }) {
  const opacity = intensity === "strong" ? "opacity-70" : "opacity-40";
  return (
    <div className={cn("absolute inset-0 overflow-hidden pointer-events-none", className)}>
      <div className={cn("absolute -top-20 -right-20 h-[420px] w-[420px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-blue)" }} />
      <div className={cn("absolute top-1/3 -left-32 h-[360px] w-[360px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-lavender)", animationDelay: "-3s" }} />
      <div className={cn("absolute bottom-0 right-1/4 h-[280px] w-[280px] rounded-full blur-3xl animate-orb-float", opacity)} style={{ background: "var(--brand-gold)", animationDelay: "-6s" }} />
    </div>
  );
}
