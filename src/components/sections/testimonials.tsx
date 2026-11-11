import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useState } from "react";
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
  if (!t) return null;

  return (
    <section className="section bg-brand-soft/60" aria-roledescription="carousel" aria-label="What people say about us">
      <div className="container-page">
        <SectionHeading eyebrow="Voices" title="What our supporters say" align="center" />
        <div
          className="mx-auto mt-12 max-w-3xl text-center"
          role="group"
          aria-label="Testimonials — use left and right arrow keys to navigate"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(index + 1);
            if (e.key === "ArrowLeft") go(index - 1);
          }}
        >
          <figure aria-roledescription="slide" aria-label={`${index + 1} of ${count}`} aria-live="polite">
            <Quote aria-hidden className="mx-auto size-10 text-accent" />
            <blockquote className="mt-6 font-display text-2xl leading-snug text-ink sm:text-3xl">“{t.quote}”</blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-4">
              <Avatar name={t.name} className="size-12 text-base" />
              <span className="text-left">
                <span className="block font-semibold">{t.name}</span>
                <span className="block text-sm text-ink-soft">{t.role}</span>
              </span>
            </figcaption>
          </figure>
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous testimonial"
              className="inline-flex size-11 items-center justify-center rounded-full border border-brand/30 bg-white text-brand hover:bg-brand hover:text-white"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === index}
                  className={cn("h-2.5 rounded-full transition-all", i === index ? "w-8 bg-accent" : "w-2.5 bg-brand/25")}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next testimonial"
              className="inline-flex size-11 items-center justify-center rounded-full border border-brand/30 bg-white text-brand hover:bg-brand hover:text-white"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
