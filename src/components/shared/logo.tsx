import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function Logo({ className, withWordmark = false }: { className?: string; withWordmark?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)}>
      <LogoMark className="h-10 w-10" />
      {withWordmark && (
        <span className="font-display text-[22px] leading-none text-brand-ink">Golden Hands</span>
      )}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid place-items-center rounded-full bg-white shadow-soft ring-1 ring-black/5 overflow-hidden shrink-0",
        className,
      )}
    >
      <Image
        src="/golden-hands-logo.png"
        alt="Golden Hands — Free your mind"
        width={120}
        height={120}
        className="h-full w-full object-contain p-0.5"
        priority
      />
    </span>
  );
}
