import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        // On narrow phones the row scrolls sideways instead of wrapping into a lumpy pill.
        "bg-muted flex max-w-full gap-1 overflow-x-auto rounded-full p-1 sm:inline-flex",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "text-ink-soft hover:text-ink data-[state=active]:text-brand data-[state=active]:shadow-soft shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors data-[state=active]:bg-white sm:px-5",
        className,
      )}
      {...props}
    />
  );
}
