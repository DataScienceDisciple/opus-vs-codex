import type { PropsWithChildren } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

type BadgeProps = PropsWithChildren<{
  variant?: BadgeVariant;
  className?: string;
}>;

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-slate-700 text-dashboard-text",
  success: "bg-dashboard-success/20 text-dashboard-success",
  warning: "bg-dashboard-warning/20 text-dashboard-warning",
  danger: "bg-dashboard-danger/20 text-dashboard-danger",
  info: "bg-dashboard-primary/20 text-sky-300",
};

export function Badge({ children, className, variant = "default" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
