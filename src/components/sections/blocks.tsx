import { ArrowRight, Heart, Quote } from "lucide-react";
import { Link } from "react-router";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { impactLadder, partners } from "~/content/misc";
import { useCountUp } from "~/hooks/use-count-up";
import { cn } from "~/lib/cn";
import { formatCompact, formatINR, formatNumber } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import type { Stat } from "~/types";

/* ------------------------------- Stat counter ------------------------------ */

export function StatCounter({ stat, light = false }: { stat: Stat; light?: boolean }) {
  const { ref, value } = useCountUp<HTMLParagraphElement>(stat.value);
  return (
    <div>
      <p
        ref={ref}
        className={cn(
          "font-display text-4xl font-semibold sm:text-5xl",
          light ? "text-white" : "text-brand",
        )}
      >
        {stat.compact ? formatCompact(value) : formatNumber(value)}
        {stat.suffix}
      </p>
      <p
        className={cn(
          "mt-1 text-sm font-medium sm:text-base",
          light ? "text-white/85" : "text-ink-soft",
        )}
      >
        {stat.label}
      </p>
    </div>
  );
}

export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <section aria-label="Our impact in numbers" className="bg-brand">
      <div className="container-page grid grid-cols-2 gap-8 py-12 text-center md:grid-cols-4">
        {stats.map((s) => (
          <StatCounter key={s.label} stat={s} light />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ Impact ladder ------------------------------ */

export function ImpactLadder() {
  return (
    <section className="section">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <SectionHeading
            eyebrow="How your money helps"
            title="Every rupee goes further than you think"
            intro="86% of every donation goes directly to programs. Here's what your gift can do."
          />
          <Button asChild size="lg" className="mt-8">
            <Link to={ROUTES.donate}>
              <Heart aria-hidden className="fill-current" /> Give now
            </Link>
          </Button>
        </Reveal>
        <ul className="space-y-3">
          {impactLadder.map((item, i) => (
            <Reveal key={item.amount} delay={i * 0.05}>
              <li className="border-line shadow-soft flex items-center gap-5 rounded-2xl border bg-white p-5">
                <span className="font-display text-accent min-w-24 text-2xl font-semibold">
                  {formatINR(item.amount)}
                </span>
                <span className="text-ink">{item.label}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------- CTA band -------------------------------- */

interface CtaBandProps {
  title?: string;
  text?: string;
  image?: string;
}

export function CtaBand({
  title = "Sahas means courage. Show some today.",
  text = "Join the volunteers and donors keeping our city green, clean, healthy and safe — one drive at a time.",
  image = "fieldRow",
}: CtaBandProps) {
  return (
    <section className="bg-brand-dark relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-35">
        <Img id={image} ratio="16/9" sizes="100vw" alt="" />
      </div>
      <div className="from-brand-dark via-brand-dark/80 to-brand-dark/50 absolute inset-0 -z-10 bg-gradient-to-t" />
      <div className="container-page py-20 text-center sm:py-28">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-(length:--text-h2) font-semibold text-white">
            {title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-(length:--text-lead) text-white/90">{text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to={ROUTES.donate}>
                <Heart aria-hidden className="fill-current" /> Donate now
              </Link>
            </Button>
            <Button asChild size="lg" variant="outlineLight">
              <Link to={ROUTES.volunteer}>Become a volunteer</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- Logo wall -------------------------------- */

export function LogoWall() {
  return (
    <section className="section bg-white" aria-labelledby="partners-heading">
      <div className="container-page">
        <p
          id="partners-heading"
          className="text-ink-soft text-center text-sm font-bold tracking-[0.14em] uppercase"
        >
          Trusted by partners who share our vision
        </p>
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {partners.map((p) => (
            <li
              key={p.name}
              className="border-line bg-bg font-display text-ink-soft hover:text-brand flex h-20 items-center justify-center rounded-xl border px-4 text-center text-base font-semibold grayscale transition"
            >
              {p.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------- Timeline -------------------------------- */

export function Timeline({ items }: { items: { year: string; title: string; text: string }[] }) {
  return (
    <ol className="border-brand/20 relative space-y-10 border-l-2 pl-8">
      {items.map((item) => (
        <li key={item.year} className="relative">
          <span
            className="bg-accent ring-bg absolute top-1 -left-[2.6rem] flex size-5 items-center justify-center rounded-full ring-4"
            aria-hidden
          />
          <p className="font-display text-accent text-lg font-semibold">{item.year}</p>
          <h3 className="mt-1 text-xl font-semibold">{item.title}</h3>
          <p className="text-ink-soft mt-2">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------- Featured split block ---------------------------- */

interface FeatureSplitProps {
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  href: string;
  cta: string;
  quote?: string;
  reverse?: boolean;
}

export function FeatureSplit({
  eyebrow,
  title,
  text,
  image,
  href,
  cta,
  quote,
  reverse,
}: FeatureSplitProps) {
  return (
    <div
      className={cn(
        "grid items-center gap-10 lg:grid-cols-2 lg:gap-16",
        reverse && "lg:[&>*:first-child]:order-2",
      )}
    >
      <Reveal className="shadow-lift overflow-hidden rounded-3xl">
        <Img id={image} ratio="4/3" sizes="(min-width: 1024px) 50vw, 100vw" />
      </Reveal>
      <Reveal>
        <SectionHeading eyebrow={eyebrow} title={title} intro={text} />
        {quote && (
          <blockquote className="border-gold font-display text-ink mt-6 flex gap-3 border-l-4 pl-5 text-lg italic">
            <Quote aria-hidden className="text-gold size-6 shrink-0" />
            {quote}
          </blockquote>
        )}
        <Button asChild variant="secondary" className="mt-8">
          <Link to={href}>
            {cta} <ArrowRight aria-hidden />
          </Link>
        </Button>
      </Reveal>
    </div>
  );
}
