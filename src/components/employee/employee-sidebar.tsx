"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, Heart, ListChecks, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/cn";

const links = [
  { href: "/dashboard",  label: "Home",       icon: Home },
  { href: "/book",       label: "Book",       icon: Calendar },
  { href: "/mood",       label: "Mood",       icon: Heart },
  { href: "/sessions",   label: "Sessions",   icon: ListChecks },
  { href: "/assistant",  label: "Assistant",  icon: Sparkles },
  { href: "/therapists", label: "Therapists", icon: Users },
];

export function EmployeeSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col px-6 py-8 border-r border-surface-border bg-surface-raised">
      <Logo className="mb-12" />
      <nav className="flex flex-col gap-1">
        {links.map(l => {
          const active = pathname === l.href || pathname?.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-2xl text-sm font-medium transition",
                active
                  ? "bg-brand-lavender/15 text-brand-lavender-ink"
                  : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
              )}
            >
              <l.icon className="h-4 w-4" strokeWidth={1.5} />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl p-5 bg-gradient-to-br from-brand-lavender/15 to-brand-gold/10 border border-brand-gold/20">
        <p className="text-eyebrow text-brand-gold-ink mb-2">Quick book</p>
        <p className="text-sm text-brand-ink leading-snug mb-3">Feeling tense? A 30-minute reset can change your afternoon.</p>
        <Link
          href="/book"
          className="inline-flex items-center justify-center w-full h-9 rounded-full bg-brand-ink text-white text-sm font-medium hover:shadow-lift transition"
        >
          Book a Massage
        </Link>
      </div>
    </aside>
  );
}
