"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Home, Calendar, Heart, ListChecks, Sparkles, Users, LayoutDashboard, Activity, FileText, Wallet, LogOut } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const EMPLOYEE_LINKS = [
  { href: "/dashboard",  label: "Home",       icon: Home },
  { href: "/book",       label: "Book",       icon: Calendar },
  { href: "/mood",       label: "Mood",       icon: Heart },
  { href: "/sessions",   label: "Sessions",   icon: ListChecks },
  { href: "/assistant",  label: "Assistant",  icon: Sparkles },
  { href: "/therapists", label: "Therapists", icon: Users },
];

const ADMIN_LINKS = [
  { href: "/admin",         label: "Overview", icon: LayoutDashboard },
  { href: "/admin/team",    label: "Team",     icon: Users },
  { href: "/admin/burnout", label: "Burnout",  icon: Activity },
  { href: "/admin/reports", label: "Reports",  icon: FileText },
  { href: "/admin/budget",  label: "Budget",   icon: Wallet },
];

export function MobileNav({ variant }: { variant: "employee" | "admin" }) {
  const pathname = usePathname();
  const links = variant === "admin" ? ADMIN_LINKS : EMPLOYEE_LINKS;
  const accentActive = variant === "admin" ? "bg-brand-gold/15 text-brand-gold-ink" : "bg-brand-lavender/15 text-brand-lavender-ink";

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <Logo />
          {variant === "admin" && <Badge variant="gold">Admin</Badge>}
        </div>
        <nav className="grid gap-1">
          {links.map(l => {
            const active = pathname === l.href || pathname?.startsWith(l.href + "/");
            return (
              <SheetClose asChild key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition",
                    active ? accentActive : "text-brand-ink-soft hover:bg-surface-sunken hover:text-brand-ink",
                  )}
                >
                  <l.icon className="h-4 w-4" strokeWidth={1.5} />
                  {l.label}
                </Link>
              </SheetClose>
            );
          })}
        </nav>
        <form action="/api/auth/sign-out" method="POST" className="pt-2 border-t border-surface-border mt-2">
          <button
            type="submit"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-brand-ink-soft hover:bg-surface-sunken w-full transition"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
          </button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
