import { forwardRef, type HTMLAttributes } from "react";

import { cn } from "../../lib/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ className, ...props }, ref) {
  return (
    <div
      className={cn(
        "rounded-md border border-slate-700/70 bg-slate-800/95 p-4 shadow-card transition",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
