import { cn } from "~/lib/cn";
import type { LocalImage } from "~/types";

interface LocalImgProps {
  image: LocalImage;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  lang?: string;
}

/** `srcset` for a pre-optimised local image (`${base}-${w}.webp`). */
export function localSrcSet(image: LocalImage): string {
  return image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(", ");
}

/** Smallest variant at least `minWidth` wide (or the largest available). */
export function localSrc(image: LocalImage, minWidth = 0): string {
  const w = image.widths.find((x) => x >= minWidth) ?? image.widths[image.widths.length - 1];
  return `${image.base}-${w}.webp`;
}

/** Responsive, lazy-loaded image for files in /public/media with reserved dimensions (no CLS). */
export function LocalImg({
  image,
  alt,
  sizes = "100vw",
  className,
  priority = false,
  lang,
}: LocalImgProps) {
  return (
    <img
      src={localSrc(image, 600)}
      srcSet={localSrcSet(image)}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      lang={lang}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
