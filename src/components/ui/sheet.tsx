"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

export function SheetContent({
  side = "right", className, children, ...props
}: D.DialogContentProps & { side?: "right" | "bottom" }) {
  const pos = side === "right"
    ? "right-0 top-0 h-full w-[min(420px,100vw)] data-[state=open]:slide-in-from-right"
    : "bottom-0 left-0 right-0 max-h-[80vh] rounded-t-4xl data-[state=open]:slide-in-from-bottom";
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 bg-brand-ink/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content
        {...props}
        className={cn("fixed z-50 glass shadow-lift p-6 data-[state=open]:animate-in", pos, className)}
      >
        {children}
        <D.Close className="absolute top-5 right-5 h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
