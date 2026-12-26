import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[var(--radius-badge)] border px-2 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[var(--color-primary)] text-[var(--color-on-primary)]",
        accent: "border-transparent bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]",
        outline: "border-[var(--color-outline-variant)] text-[var(--color-on-surface-muted)] bg-transparent",
        success: "border-transparent bg-[var(--color-success-container)] text-[var(--color-on-success-container)]",
        warning: "border-transparent bg-[var(--color-warning-container)] text-[var(--color-on-warning-container)]",
        danger: "border-transparent bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

