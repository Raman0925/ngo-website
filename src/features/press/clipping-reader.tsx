import { ChevronLeft, ChevronRight, ExternalLink as ExternalIcon } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { LocalImg } from "~/components/shared/local-img";
import { ExternalLink } from "~/components/shared/misc";
import { Badge } from "~/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { formatDate } from "~/lib/format";
import type { PressClipping } from "~/types";

interface ClippingReaderProps {
  items: PressClipping[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Full-size, scrollable clipping viewer. Esc closes; ←/→ browse. */
export function ClippingReader({ items, index, onIndexChange }: ClippingReaderProps) {
  const item = index === null ? undefined : items[index];
  const count = items.length;
  const go = (delta: number) => index !== null && onIndexChange((index + delta + count) % count);

  // The reader is opened by its parent (no Radix trigger), so return focus to whatever opened it.
  // Layout effect: runs before Radix moves focus into the dialog.
  const isOpen = item !== undefined;
  const returnFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (isOpen) {
      if (!returnFocus.current && document.activeElement instanceof HTMLElement)
        returnFocus.current = document.activeElement;
      return;
    }
    const el = returnFocus.current;
    returnFocus.current = null;
    if (el?.isConnected) requestAnimationFrame(() => el.focus());
  }, [isOpen]);

  return (
    <Dialog open={item !== undefined} onOpenChange={(open) => !open && onIndexChange(null)}>
      {item && index !== null && (
        <DialogContent
          closeLabel="Close clipping"
          className="max-h-[92vh] w-[min(96vw,72rem)] overflow-y-auto"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <div className="grid lg:grid-cols-[1.4fr_1fr]">
            <div className="bg-ink/95 p-3 sm:p-6">
              <LocalImg
                image={item.image}
                alt={`${item.outlet} newspaper clipping: ${item.title}`}
                sizes="(min-width: 1024px) 60vw, 96vw"
                className="mx-auto h-auto max-w-full rounded-lg object-contain"
                priority
              />
            </div>
            <div className="flex flex-col gap-4 p-6 sm:p-8 lg:sticky lg:top-0 lg:max-h-[92vh] lg:self-start lg:overflow-y-auto">
              <Badge tone="brand" className="self-start">
                {item.topic}
              </Badge>
              <DialogTitle className="font-display text-2xl leading-tight font-semibold">
                {item.title}
              </DialogTitle>
              <p lang="hi" className="text-ink-soft">
                {item.headline}
              </p>
              <p className="text-ink-soft text-sm">
                <span className="text-accent font-semibold">{item.outlet}</span>
                {item.edition && <> · {item.edition}</>} ·{" "}
                <time dateTime={item.date}>{formatDate(item.date)}</time>
              </p>
              <DialogDescription className="leading-relaxed">{item.summary}</DialogDescription>
              {item.sourceUrl && (
                <ExternalLink
                  href={item.sourceUrl}
                  className="text-brand inline-flex items-center gap-2 text-sm font-semibold underline"
                >
                  View on Instagram <ExternalIcon aria-hidden className="size-4" />
                </ExternalLink>
              )}
              <div className="border-line mt-auto flex items-center justify-between gap-3 border-t pt-4">
                <span className="text-ink-soft text-sm">
                  {index + 1} / {count}
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous clipping"
                    className="border-line hover:bg-brand inline-flex size-10 items-center justify-center rounded-full border hover:text-white"
                  >
                    <ChevronLeft aria-hidden className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next clipping"
                    className="border-line hover:bg-brand inline-flex size-10 items-center justify-center rounded-full border hover:text-white"
                  >
                    <ChevronRight aria-hidden className="size-5" />
                  </button>
                </span>
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
