import { ExternalLink as ExternalIcon, Instagram, Play } from "lucide-react";
import { useState } from "react";
import { ExternalLink } from "~/components/shared/misc";
import { Badge } from "~/components/ui/primitives";
import { reelCover, reelUrl } from "~/content/videos";
import type { WorkVideo } from "~/types";
import { InstagramInline, YouTubeInline } from "./reel-player";

const Cover = ({ video }: { video: WorkVideo }) => (
  <img
    src={reelCover(video.id)}
    alt=""
    width={480}
    height={600}
    loading="lazy"
    decoding="async"
    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
  />
);

const PlayBadge = ({ external = false }: { external?: boolean }) => (
  <span
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
    aria-hidden
  >
    <span className="text-accent shadow-lift flex size-14 items-center justify-center rounded-full bg-white/90 transition-transform group-hover:scale-110">
      {external ? (
        <Instagram className="size-6" />
      ) : (
        <Play className="ml-0.5 size-6 fill-current" />
      )}
    </span>
  </span>
);

/**
 * One video tile (4:5). Playback depends on where the video can play:
 *  - `youtubeId`  → tap the cover, plays inline from YouTube
 *  - `embeddable` → Instagram player sits in the tile, cropped to the video
 *  - otherwise    → opens the reel on Instagram (licensed-music reels can't be embedded)
 */
export function ReelCard({ video }: { video: WorkVideo }) {
  const [playing, setPlaying] = useState(false);
  const external = !video.youtubeId && !video.embeddable;

  return (
    <figure className="flex h-full flex-col">
      <div className="group bg-ink shadow-soft relative aspect-[4/5] overflow-hidden rounded-2xl">
        {video.youtubeId ? (
          playing ? (
            <YouTubeInline id={video.youtubeId} title={video.title} />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play video: ${video.title}`}
              className="focus-visible:ring-accent/40 absolute inset-0 h-full w-full focus-visible:ring-4 focus-visible:outline-none"
            >
              <Cover video={video} />
              <PlayBadge />
            </button>
          )
        ) : video.embeddable ? (
          <>
            <Cover video={video} />
            <InstagramInline id={video.id} title={video.title} />
          </>
        ) : (
          <ExternalLink
            href={reelUrl(video.id)}
            aria-label={`Watch on Instagram: ${video.title}`}
            className="focus-visible:ring-accent/40 absolute inset-0 focus-visible:ring-4 focus-visible:outline-none"
          >
            <Cover video={video} />
            <span
              className="from-ink/60 absolute inset-0 bg-gradient-to-t to-transparent"
              aria-hidden
            />
            <PlayBadge external />
          </ExternalLink>
        )}
        <Badge tone="dark" className="pointer-events-none absolute top-3 left-3 z-10">
          {video.topic}
        </Badge>
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-2">
        <span className="text-sm leading-snug font-semibold">{video.title}</span>
        {external && (
          <span className="text-ink-soft flex shrink-0 items-center gap-1 text-xs">
            Instagram <ExternalIcon aria-hidden className="size-3" />
          </span>
        )}
      </figcaption>
    </figure>
  );
}
