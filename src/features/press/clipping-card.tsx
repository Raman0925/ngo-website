import { Newspaper } from "lucide-react";
import { LocalImg } from "~/components/shared/local-img";
import { Badge } from "~/components/ui/primitives";
import { formatDate } from "~/lib/format";
import type { PressClipping } from "~/types";

interface ClippingCardProps {
  clipping: PressClipping;
  onOpen: () => void;
}

/** Card for one newspaper clipping. The whole card opens the full-size reader. */
export function ClippingCard({ clipping, onOpen }: ClippingCardProps) {
  return (
    <article className="group border-line bg-surface shadow-soft hover:shadow-lift relative flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow">
      <div className="bg-muted relative aspect-[4/5] overflow-hidden">
        <LocalImg
          image={clipping.image}
          alt={`${clipping.outlet} clipping: ${clipping.title}`}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <Badge tone="dark" className="absolute top-3 left-3">
          <Newspaper aria-hidden className="size-3.5" /> {clipping.outlet}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-ink-soft text-sm">
          <time dateTime={clipping.date}>{formatDate(clipping.date)}</time>
          {clipping.edition && <> · {clipping.edition}</>}
        </p>
        <h3 className="font-display mt-2 text-lg leading-snug font-semibold">
          <button
            type="button"
            onClick={onOpen}
            className="group-focus-within:text-brand hover:text-brand text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {clipping.title}
          </button>
        </h3>
        <p lang="hi" className="text-ink-soft mt-1 text-sm">
          {clipping.headline}
        </p>
      </div>
    </article>
  );
}
