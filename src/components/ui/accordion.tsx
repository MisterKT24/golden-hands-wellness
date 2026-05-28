"use client";
import * as A from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export const Accordion = A.Root;
export const AccordionItem = ({ className, ...p }: A.AccordionItemProps) => (
  <A.Item className={cn("border-b border-surface-border last:border-0", className)} {...p} />
);
export function AccordionTrigger({ className, children, ...p }: A.AccordionTriggerProps) {
  return (
    <A.Header className="flex">
      <A.Trigger
        {...p}
        className={cn(
          "flex flex-1 items-center justify-between py-5 text-left font-medium text-brand-ink",
          "[&[data-state=open]>svg]:rotate-180", className,
        )}
      >
        {children}
        <ChevronDown className="h-4 w-4 transition-transform" strokeWidth={1.5} />
      </A.Trigger>
    </A.Header>
  );
}
export function AccordionContent({ className, ...p }: A.AccordionContentProps) {
  return (
    <A.Content
      className={cn("overflow-hidden text-[15px] text-brand-ink-soft data-[state=open]:animate-in data-[state=open]:fade-in", className)}
      {...p}
    />
  );
}
