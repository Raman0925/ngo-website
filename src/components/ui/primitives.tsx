import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "~/lib/cn";
import { percent } from "~/lib/format";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border-line bg-surface shadow-soft rounded-2xl border", className)}
      {...props}
    />
  );
}

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
  {
    variants: {
      tone: {
        brand: "bg-brand-soft text-brand-dark",
        accent: "bg-accent-soft text-accent-dark",
        neutral: "bg-muted text-ink-soft",
        dark: "bg-ink/75 text-white backdrop-blur",
      },
    },
    defaultVariants: { tone: "brand" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = percent(value, max);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${pct}% funded`}
      className="bg-muted h-2.5 w-full overflow-hidden rounded-full"
    >
      <div className="bg-accent h-full rounded-full" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("bg-muted animate-pulse rounded-xl", className)} />;
}
