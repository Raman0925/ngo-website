import { Link } from "react-router";
import { site } from "~/content/site";
import { cn } from "~/lib/cn";

/** Text + mark logo. Replace the SVG mark with the real logo file when available. */
export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${site.name} — home`}>
      <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="20" fill={light ? "#fff" : "var(--color-brand)"} />
        <path
          d="M20 9c-3.5 4.2-7 8-7 12.4A7 7 0 0 0 20 28.4a7 7 0 0 0 7-7C27 17 23.5 13.2 20 9Z"
          fill="var(--color-gold)"
        />
        <path d="M11 31.5c5.6-2.6 12.4-2.6 18 0" stroke={light ? "var(--color-brand)" : "#fff"} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-display text-xl font-semibold", light ? "text-white" : "text-brand")}>
          {site.shortName}
        </span>
        <span className={cn("block text-[0.68rem] font-semibold tracking-[0.18em] uppercase", light ? "text-white/80" : "text-ink-soft")}>
          Welfare Society
        </span>
      </span>
    </Link>
  );
}
