import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Panel & Piksel helpers for migrated screens. The system CSS lives in src/panel-piksel (copied unchanged
 * from the panel-piksel-ui skill); these helpers only compose its class names.
 */

/** System pixel icon names used in the app (src/panel-piksel/icons.css, `.icon .i-*`). */
export type IconName =
  | "arrow-right"
  | "bookmark"
  | "upload"
  | "download"
  | "warning"
  | "minus"
  | "error"
  | "success"
  | "info"
  | "user"
  | "settings"
  | "menu"
  | "dashboard"
  | "building"
  | "briefcase"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "chevron-up"
  | "close"
  | "external"
  | "file"
  | "filter"
  | "logout"
  | "monitor"
  | "pin"
  | "search"
  | "users";

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <span className={cn("icon", `i-${name}`, className)} aria-hidden="true" />;
}

/** Class list for `.btn` (button or link). Utility classes from the shadcn Button must not be mixed in. */
export function ppButton({
  variant = "primary",
  compact = false,
  full = false,
  className,
}: {
  variant?: "primary" | "secondary";
  compact?: boolean;
  full?: boolean;
  className?: string;
} = {}) {
  return cn("btn", `btn-${variant}`, compact && "btn-compact", full && "btn-full", className);
}

/** Icon shown with each `.badge-status` tone (colour is never the only signal). */
export const toneIcon = {
  info: "info",
  success: "success",
  error: "error",
  neutral: "minus",
} as const;

/** `.badge.badge-status[data-status]` with its icon and visible label (design.md §6.25, K8). */
export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: keyof typeof toneIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("badge badge-status", className)} data-status={tone}>
      <Icon name={toneIcon[tone]} />
      {children}
    </span>
  );
}
