import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { GalleryImage } from "./gallery-image";
import type { GalleryEntry } from "./uploaded-photos";

interface LightboxProps {
  items: GalleryEntry[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Accessible lightbox: focus-trapped dialog, Esc to close, ←/→ or buttons to navigate. */
export function Lightbox({ items, index, onIndexChange }: LightboxProps) {
  const item = index === null ? undefined : items[index];
  const count = items.length;
  const go = (delta: number) => {
    if (index === null) return;
    onIndexChange((index + delta + count) % count);
  };

  return (
    <Dialog open={item !== undefined} onOpenChange={(open) => !open && onIndexChange(null)}>
      {item && index !== null && (
        <DialogContent
          closeLabel="Close image"
          className="bg-ink"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <DialogTitle className="sr-only">{item.caption}</DialogTitle>
          <DialogDescription className="sr-only">
            Image {index + 1} of {count}. Use the left and right arrow keys to browse.
          </DialogDescription>
          <figure>
            <div className="bg-ink max-h-[78vh]">
              <GalleryImage
                item={item}
                ratio="3/2"
                sizes="94vw"
                className="max-h-[78vh] object-contain"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 bg-white px-5 py-4">
              <span>
                <span className="font-semibold">{item.caption}</span>
                <span className="text-ink-soft ml-2 text-sm">
                  {index + 1} / {count}
                </span>
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className="border-line hover:bg-brand inline-flex size-10 items-center justify-center rounded-full border hover:text-white"
                >
                  <ChevronLeft aria-hidden className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className="border-line hover:bg-brand inline-flex size-10 items-center justify-center rounded-full border hover:text-white"
                >
                  <ChevronRight aria-hidden className="size-5" />
                </button>
              </span>
            </figcaption>
          </figure>
        </DialogContent>
      )}
    </Dialog>
  );
}
