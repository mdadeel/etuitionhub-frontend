import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

function Tabs({ className, ...props }) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  );
}

function TabsList({ className, variant = "pill", ...props }) {
  const variants = {
    pill: "inline-flex h-9 items-center justify-start rounded-lg bg-muted/60 p-1 text-muted-foreground border border-border/50",
    underline: "flex items-center justify-start border-b border-border gap-4 bg-transparent p-0",
  };

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(variants[variant] || variants.pill, className)}
      {...props}
    />
  );
}

function TabsTrigger({ className, variant = "pill", count, children, ...props }) {
  const variants = {
    pill: cn(
      "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium ring-offset-background transition-all",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
      "data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs data-[state=active]:border-border/60"
    ),
    underline: cn(
      "relative inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
      "focus-visible:outline-none focus-visible:text-foreground disabled:pointer-events-none disabled:opacity-50",
      "data-[state=active]:text-primary font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary after:opacity-0 data-[state=active]:after:opacity-100"
    ),
  };

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(variants[variant] || variants.pill, className)}
      {...props}
    >
      <span>{children}</span>
      {count !== undefined && (
        <span className="ml-1 rounded-full bg-muted-foreground/15 px-1.5 py-0.2 text-[10px] font-semibold">
          {count}
        </span>
      )}
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "flex-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 animate-in fade-in-50 duration-150",
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
export default Tabs;

