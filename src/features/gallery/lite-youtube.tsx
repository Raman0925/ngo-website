import { Play } from "lucide-react";
import { useState } from "react";

/**
 * Lightweight YouTube facade: shows a thumbnail and only loads the (privacy-enhanced)
 * youtube-nocookie iframe after the visitor clicks play. Saves ~500 KB per embed.
 */
export function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [active, setActive] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink shadow-soft">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setActive(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play video: ${title}`}>
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            width={480}
            height={360}
            loading="lazy"
            className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-18 items-center justify-center rounded-full bg-accent text-white shadow-lift transition-transform group-hover:scale-110">
              <Play aria-hidden className="ml-1 size-8 fill-current" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
