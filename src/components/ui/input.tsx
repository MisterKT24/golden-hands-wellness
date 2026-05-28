import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl bg-surface-sunken border border-transparent px-4 text-[15px] text-brand-ink placeholder:text-brand-ink-soft/60",
        "focus:outline-none focus:border-brand-lavender focus:ring-4 focus:ring-brand-lavender/20 transition",
        className,
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Label = ({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className={cn("text-sm font-medium text-brand-ink-soft mb-1.5 block", className)} {...p} />
);
