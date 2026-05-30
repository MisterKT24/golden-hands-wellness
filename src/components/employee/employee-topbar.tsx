import Link from "next/link";
import { Menu, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Logo } from "@/components/shared/logo";
import { currentUser } from "@/lib/auth";

export async function EmployeeTopbar() {
  const user = await currentUser();
  const firstName = user?.name?.split(" ")[0] ?? "there";
  return (
    <header className="sticky top-0 z-30 glass border-b border-surface-border">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Mobile-only menu + logo */}
          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <Logo className="lg:hidden" withWordmark={false} />
          <div className="hidden lg:block">
            <p className="text-eyebrow text-brand-ink-soft">Good day</p>
            <p className="font-display text-xl text-brand-ink leading-tight">Hi, {firstName}.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action="/api/auth/sign-out" method="POST" className="hidden sm:block">
            <Button type="submit" variant="ghost" size="sm" className="gap-2">
              <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
            </Button>
          </form>
          <Link href="/dashboard" className="contents" aria-label="Open profile">
            <Avatar src={user?.avatarUrl ?? null} name={user?.name ?? "You"} size={36} />
          </Link>
        </div>
      </div>
    </header>
  );
}
