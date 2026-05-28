"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const links = [
  { href: "/for-employees",  label: "For employees" },
  { href: "/for-companies",  label: "For companies" },
  { href: "/pricing",        label: "Pricing" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll(); window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all",
        scrolled ? "py-3" : "py-5",
      )}
    >
      <div className={cn(
        "mx-auto max-w-6xl px-4 sm:px-6 flex items-center justify-between transition-all rounded-full",
        scrolled && "glass shadow-soft px-4",
      )}>
        <Logo />
        <nav className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="px-4 py-2 text-sm text-brand-ink-soft hover:text-brand-ink transition">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/sign-up">Book a demo</Link>
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
