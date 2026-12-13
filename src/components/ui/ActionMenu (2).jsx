import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const ActionMenuRoot = DropdownMenuPrimitive.Root;
const ActionMenuTrigger = DropdownMenuPrimitive.Trigger;
const ActionMenuPortal = DropdownMenuPrimitive.Portal;

function ActionMenuContent({
  className,
  align = "end",
  sideOffset = 4,
  children,
  ...props
}) {
  return (
    <ActionMenuPortal>
      <DropdownMenuPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-[10rem] overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-premium-md",
          "animate-in fade-in-80 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
        {...props}
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </ActionMenuPortal>
  );
}

function ActionMenuItem({
  className,
  variant = "default",
  inset,
  children,
  ...props
}) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-1.5 text-xs font-medium outline-none transition-colors",
        "focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        variant === "destructive" &&
          "text-destructive focus:bg-destructive/10 focus:text-destructive",
        inset && "pl-8",
        className
      )}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Item>
  );
}

function ActionMenuSeparator({ className, ...props }) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ActionMenuLabel({ className, inset, ...props }) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn(
        "px-2.5 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider",
        inset && "pl-8",
        className
      )}
      {...props}
    />
  );
}

/**
 * High-Level Convenience ActionMenu Component
 * Usage:
 * <ActionMenu items={[
 *   { label: 'Edit', icon: Edit, onClick: handleEdit },
 *   { separator: true },
 *   { label: 'Delete', icon: Trash2, onClick: handleDelete, variant: 'destructive' }
 * ]} />
 */
export function ActionMenu({
  items = [],
  trigger,
  align = "end",
  ariaLabel = "Actions menu",
  className,
}) {
  return (
    <ActionMenuRoot>
      <ActionMenuTrigger asChild>
        {trigger || (
          <button
            type="button"
            aria-label={ariaLabel}
            className={cn(
              "inline-flex size-8 min-h-[32px] min-w-[32px] items-center justify-center rounded-md border border-border/60 bg-background text-muted-foreground transition-colors",
              "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              className
            )}
          >
            <MoreHorizontal className="size-4" />
          </button>
        )}
      </ActionMenuTrigger>
      <ActionMenuContent align={align}>
        {items.map((item, index) => {
          if (item.separator) {
            return <ActionMenuSeparator key={`sep-${index}`} />;
          }
          if (item.label && !item.onClick && item.isHeader) {
            return (
              <ActionMenuLabel key={`label-${index}`}>
                {item.label}
              </ActionMenuLabel>
            );
          }
          const Icon = item.icon;
          return (
            <ActionMenuItem
              key={`item-${index}-${item.label}`}
              variant={item.variant || "default"}
              disabled={item.disabled}
              onSelect={item.onClick}
            >
              {Icon && <Icon className="size-3.5 text-muted-foreground group-focus:text-inherit" />}
              <span>{item.label}</span>
            </ActionMenuItem>
          );
        })}
      </ActionMenuContent>
    </ActionMenuRoot>
  );
}

export {
  ActionMenuRoot,
  ActionMenuTrigger,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuLabel,
};
export default ActionMenu;

