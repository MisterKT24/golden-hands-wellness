import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 group", className)}>
      <LogoMark className="h-8 w-8 text-brand-gold-ink" />
      {withWordmark && (
        <span className="font-display text-[22px] leading-none text-brand-ink">Golden Hands</span>
      )}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/golden-hands-mark.svg"
      alt="Golden Hands"
      width={32} height={32}
      className={cn("text-current", className)}
      priority
    />
  );
}
