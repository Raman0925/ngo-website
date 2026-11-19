import { Link } from "react-router";
import { site } from "~/content/site";
import { cn } from "~/lib/cn";

/** Official Sahas tree mark + wordmark. On dark backgrounds the mark sits on a white chip. */
export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={`${site.name} — home`}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center",
          light && "shadow-soft rounded-xl bg-white p-1.5",
        )}
      >
        <img
          src="/brand/sahas-mark.webp"
          alt=""
          width={256}
          height={277}
          className={cn("w-auto", light ? "h-10" : "h-12")}
          decoding="async"
        />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "font-display block text-xl font-semibold uppercase",
            light ? "text-white" : "text-brand",
          )}
        >
          {site.shortName}
        </span>
        <span
          className={cn(
            "block text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
            light ? "text-white/80" : "text-ink-soft",
          )}
        >
          Welfare Society
        </span>
      </span>
    </Link>
  );
}
