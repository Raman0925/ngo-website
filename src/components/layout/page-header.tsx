import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Img } from "~/components/shared/img";
import { cn } from "~/lib/cn";

export interface Crumb {
  name: string;
  path: string;
}

export function Breadcrumbs({ items, light = false }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1 text-sm",
          light ? "text-white/85" : "text-ink-soft",
        )}
      >
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-1">
              {last ? (
                <span
                  aria-current="page"
                  className={cn("font-semibold", light ? "text-white" : "text-ink")}
                >
                  {c.name}
                </span>
              ) : (
                <>
                  <Link to={c.path} className="hover:underline">
                    {c.name}
                  </Link>
                  <ChevronRight aria-hidden className="size-3.5 opacity-70" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface PageHeaderProps {
  title: string;
  intro?: ReactNode;
  crumbs: Crumb[];
  eyebrow?: string;
  image?: string;
  children?: ReactNode;
}

export function PageHeader({ title, intro, crumbs, eyebrow, image, children }: PageHeaderProps) {
  if (image) {
    return (
      <section className="bg-brand-dark relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Img id={image} ratio="16/9" priority sizes="100vw" alt="" />
          <div className="from-brand-dark/95 via-brand-dark/80 to-brand-dark/40 absolute inset-0 bg-gradient-to-r" />
        </div>
        <div className="container-page py-16 sm:py-24">
          <Breadcrumbs items={crumbs} light />
          {eyebrow && (
            <p className="text-gold mt-8 text-sm font-bold tracking-[0.14em] uppercase">
              {eyebrow}
            </p>
          )}
          <h1
            className={cn(
              "max-w-3xl text-(length:--text-h1) font-semibold text-white",
              eyebrow ? "mt-3" : "mt-8",
            )}
          >
            {title}
          </h1>
          {intro && (
            <div className="mt-5 max-w-2xl text-(length:--text-lead) text-white/90">{intro}</div>
          )}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </section>
    );
  }
  return (
    <section className="border-line bg-muted/60 border-b">
      <div className="container-page py-12 sm:py-16">
        <Breadcrumbs items={crumbs} />
        {eyebrow && (
          <p className="text-accent mt-6 text-sm font-bold tracking-[0.14em] uppercase">
            {eyebrow}
          </p>
        )}
        <h1
          className={cn(
            "max-w-3xl text-(length:--text-h1) font-semibold",
            eyebrow ? "mt-3" : "mt-6",
          )}
        >
          {title}
        </h1>
        {intro && (
          <div className="text-ink-soft mt-4 max-w-2xl text-(length:--text-lead)">{intro}</div>
        )}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
