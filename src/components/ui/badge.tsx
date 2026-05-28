import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badge = cva("inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase", {
  variants: {
    variant: {
      blue:    "bg-brand-blue/30 text-brand-ink",
      lavender:"bg-brand-lavender/20 text-brand-lavender-ink",
      gold:    "bg-brand-gold/25 text-brand-gold-ink",
      success: "bg-status-success/20 text-status-success",
      danger:  "bg-status-danger/20 text-status-danger",
      outline: "border border-surface-border-strong text-brand-ink-soft",
    },
  },
  defaultVariants: { variant: "blue" },
});

export function Badge({
  className, variant, ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...props} />;
}
