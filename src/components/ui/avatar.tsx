import Image from "next/image";
import { cn } from "@/lib/cn";

function initials(name: string) {
  return name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
}

export function Avatar({
  src, name, size = 40, className,
}: { src?: string | null; name: string; size?: number; className?: string }) {
  const dim = `${size}px`;
  return src ? (
    <Image
      src={src} alt={name}
      width={size} height={size}
      className={cn("rounded-full object-cover", className)}
      style={{ width: dim, height: dim }}
    />
  ) : (
    <div
      className={cn(
        "rounded-full grid place-items-center text-white font-medium",
        "bg-gradient-to-br from-brand-lavender to-brand-gold",
        className,
      )}
      style={{ width: dim, height: dim, fontSize: size / 2.6 }}
    >
      {initials(name)}
    </div>
  );
}
