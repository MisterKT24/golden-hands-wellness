"use client";
import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/cn";

export const Tabs = T.Root;
export function TabsList({ className, ...p }: T.TabsListProps) {
  return <T.List className={cn("inline-flex items-center gap-1 p-1 rounded-full bg-surface-sunken", className)} {...p} />;
}
export function TabsTrigger({ className, ...p }: T.TabsTriggerProps) {
  return (
    <T.Trigger
      className={cn(
        "px-4 py-2 rounded-full text-sm font-medium text-brand-ink-soft transition",
        "data-[state=active]:bg-surface-raised data-[state=active]:text-brand-ink data-[state=active]:shadow-soft",
        className,
      )}
      {...p}
    />
  );
}
export const TabsContent = T.Content;
