import { useEffect, useRef, useState } from "react";
import { reelEmbedUrl } from "~/content/videos";
import { cn } from "~/lib/cn";

/**
 * Instagram's embed page = 54px profile header + square-cornered 4:5 media + footer.
 * We crop the header and footer so only the video shows, making it feel native.
 */
const IG_HEADER_PX = 54;
const IG_FOOTER_BUFFER_PX = 320;
/** Instagram's embed refuses to lay out below ~326px, so narrower tiles render at this width and scale down. */
const IG_MIN_WIDTH_PX = 328;

/**
 * Inline Instagram reel, cropped to the video. The iframe mounts only when the card
 * is near the viewport, so pages stay light; one tap on the video plays it.
 */
export function InstagramInline({
  id,
  title,
  className,
}: {
  id: string;
  title: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [boxWidth, setBoxWidth] = useState(0);

  // Track the tile width so the embed can be scaled to fit exactly.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setBoxWidth(el.clientWidth);
    update();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const frameWidth = Math.max(boxWidth, IG_MIN_WIDTH_PX);
  const scale = boxWidth > 0 ? boxWidth / frameWidth : 1;

  useEffect(() => {
    const el = ref.current;
    if (!el || mount) return;
    if (!("IntersectionObserver" in window)) {
      setMount(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mount]);

  return (
    <div ref={ref} className={cn("absolute inset-0 overflow-hidden", className)}>
      {mount && boxWidth > 0 && (
        <iframe
          src={reelEmbedUrl(id)}
          title={title}
          onLoad={() => setLoaded(true)}
          scrolling="no"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className={cn(
            "absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0",
          )}
          style={{
            width: frameWidth,
            height: frameWidth * 1.25 + IG_HEADER_PX + IG_FOOTER_BUFFER_PX,
            transform: `translateY(${-IG_HEADER_PX * scale}px) scale(${scale})`,
          }}
        />
      )}
    </div>
  );
}

/** YouTube (Shorts) player via the privacy-enhanced domain; starts playing immediately. */
export function YouTubeInline({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      className="absolute inset-0 h-full w-full border-0"
    />
  );
}
