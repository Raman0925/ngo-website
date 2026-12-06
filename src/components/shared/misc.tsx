import { motion, useReducedMotion } from "motion/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "~/lib/cn";

/** External link that always opens safely in a new tab. */
export function ExternalLink({
  children,
  className,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a target="_blank" rel="noopener noreferrer" className={className} {...props}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Fade/slide-up on scroll. Disabled when the user prefers reduced motion. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
  /** id for the heading, so a section can point at it with aria-labelledby. */
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
  as: Tag = "h2",
  id,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">{eyebrow}</p>
      )}
      <Tag id={id} className="text-(length:--text-h2) font-semibold">
        {title}
      </Tag>
      {intro && <div className="text-ink-soft mt-4 text-(length:--text-lead)">{intro}</div>}
    </div>
  );
}

/** Initials avatar on a brand-colour background — used until real, consented portraits are added. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s*/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div
      aria-hidden
      className={cn(
        "from-brand to-brand-dark font-display flex aspect-square items-center justify-center rounded-full bg-gradient-to-br text-2xl font-semibold text-white",
        className,
      )}
    >
      {initials}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-line rounded-2xl border border-dashed bg-white/60 p-6 text-center sm:p-10">
      <p className="font-display text-xl font-semibold">{title}</p>
      {children && <div className="text-ink-soft mt-2">{children}</div>}
    </div>
  );
}
