import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { SectionHeading } from "~/components/shared/misc";
import { Avatar } from "~/components/shared/misc";
import { testimonials } from "~/content/misc";
import { cn } from "~/lib/cn";

/** Keyboard-accessible testimonial carousel (no autoplay, buttons + arrow keys). */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;
  const go = (i: number) => setIndex((i + count) % count);
  const t = testimonials[index];
  /** Arrow keys move between slides when any carousel control has focus. */
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };
  if (!t) return null;

  return (
    <section
      className="section bg-brand-soft/60"
      aria-roledescription="carousel"
      aria-label="What people say about us"
    >
      <div className="container-page">
        <SectionHeading eyebrow="Voices" title="What our supporters say" align="center" />
        <div className="mx-auto mt-12 max-w-3xl text-center">
          <figure
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            aria-live="polite"
          >
            <Quote aria-hidden className="text-accent mx-auto size-10" />
            <blockquote className="font-display text-ink mt-6 text-2xl leading-snug sm:text-3xl">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-4">
              <Avatar name={t.name} className="size-12 text-base" />
              <span className="text-left">
                <span className="block font-semibold">{t.name}</span>
                <span className="text-ink-soft block text-sm">{t.role}</span>
              </span>
            </figcaption>
          </figure>
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onKeyDown={onKey}
              onClick={() => go(index - 1)}
              aria-label="Previous testimonial"
              className="border-brand/30 text-brand hover:bg-brand inline-flex size-11 items-center justify-center rounded-full border bg-white hover:text-white"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  onKeyDown={onKey}
                  onClick={() => go(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "h-2.5 rounded-full transition-all",
                    i === index ? "bg-accent w-8" : "bg-brand/25 w-2.5",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onKeyDown={onKey}
              onClick={() => go(index + 1)}
              aria-label="Next testimonial"
              className="border-brand/30 text-brand hover:bg-brand inline-flex size-11 items-center justify-center rounded-full border bg-white hover:text-white"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
