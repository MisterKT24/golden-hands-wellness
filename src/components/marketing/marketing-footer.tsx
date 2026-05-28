import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function MarketingFooter() {
  return (
    <footer className="mt-32 border-t border-surface-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm text-brand-ink-soft max-w-xs">Professional massage services delivered directly to you.</p>
          <p className="text-xs text-brand-ink-soft/70">© 2026 Golden Hands. Made in Casablanca.</p>
        </div>
        <FooterCol title="Product" links={[["/for-employees","For employees"],["/for-companies","For companies"],["/pricing","Pricing"]]} />
        <FooterCol title="Company" links={[["#","About"],["#","Careers"],["#","Press"]]} />
        <FooterCol title="Resources" links={[["#","Help center"],["#","Privacy"],["#","Terms"]]} />
      </div>
      <div className="border-t border-surface-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex items-center justify-between text-xs text-brand-ink-soft/70">
          <span>180 MAD for 30 min · 300 MAD for 60 min</span>
          <span>EN / FR</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-eyebrow text-brand-ink-soft mb-4">{title}</p>
      <ul className="space-y-2">
        {links.map(([h, l]) => (
          <li key={l}>
            <Link href={h} className="text-sm text-brand-ink-soft hover:text-brand-ink transition">{l}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
