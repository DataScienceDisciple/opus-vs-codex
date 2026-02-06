import { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-primary hover:bg-primary-hover text-white",
  secondary: "bg-card hover:bg-card-hover text-text border border-border",
  danger: "bg-danger/10 hover:bg-danger/20 text-danger border border-danger/30",
  ghost: "hover:bg-card text-text-secondary hover:text-text",
} as const;

const sizes = {
  sm: "px-2.5 py-1 text-xs",
  md: "px-3.5 py-1.5 text-sm",
  lg: "px-5 py-2.5 text-base",
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
