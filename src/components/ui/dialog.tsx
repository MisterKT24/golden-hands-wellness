"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({ className, children, ...props }: D.DialogContentProps) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 bg-brand-ink/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content
        {...props}
        className={cn(
          "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
          "w-[min(560px,calc(100vw-2rem))] glass rounded-4xl p-8 shadow-lift",
          "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
          className,
        )}
      >
        {children}
        <D.Close className="absolute top-5 right-5 h-9 w-9 rounded-full grid place-items-center hover:bg-surface-sunken transition">
          <X className="h-4 w-4" strokeWidth={1.5} />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}

export function DialogTitle({ className, ...p }: D.DialogTitleProps) {
  return <D.Title className={cn("font-display text-display-card text-brand-ink mb-2", className)} {...p} />;
}
export function DialogDescription({ className, ...p }: D.DialogDescriptionProps) {
  return <D.Description className={cn("text-brand-ink-soft text-sm mb-6", className)} {...p} />;
}
