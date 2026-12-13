import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Unified Page and Dashboard Header
 * 
 * @param {string} title - Primary page heading
 * @param {string} subtitle - Secondary description text
 * @param {React.ReactNode} badge - StatusBadge or verification badge
 * @param {React.ReactNode} backLink - Back URL string (e.g. '/dashboard')
 * @param {string} backLabel - Back button label
 * @param {React.ReactNode} actions - Action buttons and ActionMenu slot
 */
export function PageHeader({
  title,
  subtitle,
  badge,
  backLink,
  backLabel,
  actions,
  className,
  children,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 pb-4 border-b border-border/70 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="space-y-1">
        {backLink && (
          <Link
            to={backLink}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mb-1.5"
          >
            <ChevronLeft className="size-3.5" />
            <span>{backLabel || "Back"}</span>
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-display">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      {(actions || children) && (
        <div className="flex flex-wrap items-center gap-2 sm:self-center">
          {actions}
          {children}
        </div>
      )}
    </div>
  );
}

export default PageHeader;

