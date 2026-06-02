"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Activity, FileText, Wallet } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const links = [
  { href: "/admin",         label: "Overview",  icon: LayoutDashboard },
  { href: "/admin/team",    label: "Team",      icon: Users },
  { href: "/admin/burnout", label: "Burnout",   icon: Activity },
  { href: "/admin/reports", label: "Reports",   icon: FileText },
  { href: "/admin/budget",  label: "Budget",    icon: Wallet },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col px-6 py-8 border-r border-surface-border bg-surface-raised">
      <div className="mb-12 flex items-center gap-2">
        <Logo />
        <Badge variant="gold" className="-mt-0.5">Admin</Badge>
      </div>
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
                  ? "bg-brand-gold/15 text-brand-gold-ink"
                  : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
              )}
            >
              <l.icon className="h-4 w-4" strokeWidth={1.5} />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-3xl p-5 bg-gradient-to-br from-brand-lavender/15 to-brand-blue/10 border border-brand-lavender/20">
        <p className="text-eyebrow text-brand-lavender-ink mb-2">Wellness today</p>
        <p className="text-sm text-brand-ink leading-snug">Anonymized data only. Employees never see who reported what.</p>
      </div>
    </aside>
  );
}
