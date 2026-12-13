import * as React from "react";
import { cn } from "@/lib/utils";

const STATUS_TONE_MAP = {
  // Emerald (Active / Positive)
  active: "success",
  accepted: "success",
  approved: "success",
  verified: "success",
  verified_basic: "success",
  verified_enhanced: "success",
  paid: "success",
  completed: "success",
  success: "success",

  // Amber (Pending / Attention Required)
  pending: "warning",
  pending_verification: "warning",
  waiting_for_payment: "warning",
  payment_due: "warning",
  under_review: "warning",
  countered: "warning",
  paused: "warning",
  warning: "warning",

  // Rose (Destructive / Rejected)
  rejected: "destructive",
  declined: "destructive",
  cancelled: "destructive",
  failed: "destructive",
  disputed: "destructive",
  blocked: "destructive",
  banned: "destructive",
  suspended: "destructive",
  error: "destructive",

  // Sky / Neutral (Informational / Scheduled)
  scheduled: "info",
  in_progress: "info",
  info: "info",
  open: "info",
  not_started: "neutral",
  draft: "neutral",
  expired: "neutral",
};

const TONE_STYLES = {
  success: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60",
    dot: "bg-emerald-500",
  },
  warning: {
    badge: "bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60",
    dot: "bg-amber-500",
  },
  destructive: {
    badge: "bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60",
    dot: "bg-rose-500",
  },
  info: {
    badge: "bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60",
    dot: "bg-sky-500",
  },
  neutral: {
    badge: "bg-muted text-muted-foreground border-border/80 dark:bg-muted/50 dark:text-muted-foreground dark:border-border/60",
    dot: "bg-muted-foreground",
  },
};

const SIZE_STYLES = {
  xs: "text-[10px] px-1.5 py-0.5 gap-1 font-semibold",
  sm: "text-xs px-2 py-0.5 gap-1.5 font-medium",
  md: "text-xs px-2.5 py-1 gap-2 font-medium",
};

function formatStatusText(status = "") {
  if (!status) return "";
  return status
    .toString()
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * 80/15/5 Compliant Semantic Status Badge
 *
 * @param {string} status - Raw status code (e.g. 'waiting_for_payment', 'accepted', 'rejected')
 * @param {string} tone - Explicit override ('success' | 'warning' | 'destructive' | 'info' | 'neutral')
 * @param {string} label - Optional label override (defaults to humanized status)
 * @param {boolean} dot - Render pulse/solid status indicator dot
 * @param {string} size - 'xs' | 'sm' | 'md'
 */
export function StatusBadge({
  status,
  tone,
  label,
  dot,
  withDot,
  size = "sm",
  className,
  ...props
}) {
  const showDot = dot !== undefined ? dot : (withDot !== undefined ? withDot : true);
  const resolvedTone = tone || STATUS_TONE_MAP[status?.toLowerCase()] || "neutral";
  const toneStyle = TONE_STYLES[resolvedTone] || TONE_STYLES.neutral;
  const sizeStyle = SIZE_STYLES[size] || SIZE_STYLES.sm;
  const displayText = label || formatStatusText(status);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border tracking-tight transition-colors whitespace-nowrap",
        toneStyle.badge,
        sizeStyle,
        className
      )}
      {...props}
    >
      {showDot && (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", toneStyle.dot)}
          aria-hidden="true"
        />
      )}
      <span>{displayText}</span>
    </span>
  );
}

export default StatusBadge;

