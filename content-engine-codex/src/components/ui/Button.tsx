import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    fullWidth?: boolean;
  }
>;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-dashboard-primary text-white hover:bg-sky-400 focus-visible:outline-dashboard-primary",
  secondary:
    "bg-slate-700 text-dashboard-text hover:bg-slate-600 focus-visible:outline-slate-400",
  danger:
    "bg-dashboard-danger text-white hover:bg-red-400 focus-visible:outline-dashboard-danger",
  ghost:
    "bg-transparent text-dashboard-text hover:bg-slate-700 focus-visible:outline-slate-400",
};

export function Button({
  children,
  className,
  fullWidth = false,
  type = "button",
  variant = "primary",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-semibold",
        "transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variantStyles[variant],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
