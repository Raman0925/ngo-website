import { getImage, imageUrl } from "~/content/images";
import { cn } from "~/lib/cn";

interface ImgProps {
  /** Image registry key from src/content/images.ts */
  id: string;
  /** Rendered aspect, used to request correctly-cropped sizes and reserve layout space. */
  ratio?: "16/9" | "4/3" | "3/2" | "1/1" | "3/4";
  sizes?: string;
  className?: string;
  /** Set for the LCP (hero) image: eager load + high fetch priority. */
  priority?: boolean;
  /** Override alt — pass "" for decorative images. */
  alt?: string;
}

const WIDTHS = [400, 640, 960, 1280, 1600, 2000];
const RATIOS: Record<NonNullable<ImgProps["ratio"]>, number> = {
  "16/9": 9 / 16,
  "4/3": 3 / 4,
  "3/2": 2 / 3,
  "1/1": 1,
  "3/4": 4 / 3,
};

/**
 * Responsive image with explicit dimensions (no CLS), srcset, lazy loading
 * and automatic AVIF/WebP from the image CDN.
 */
export function Img({
  id,
  ratio = "4/3",
  sizes = "100vw",
  className,
  priority = false,
  alt,
}: ImgProps) {
  const img = getImage(id);
  const r = RATIOS[ratio];
  // Local images ship fixed variants; remote (Unsplash) images are cropped on the fly.
  const srcSet = img.widths
    ? img.widths.map((w) => `${imageUrl(img, w)} ${w}w`).join(", ")
    : WIDTHS.map((w) => `${imageUrl(img, w, Math.round(w * r))} ${w}w`).join(", ");
  return (
    <img
      src={imageUrl(img, 1280, Math.round(1280 * r))}
      srcSet={srcSet}
      sizes={sizes}
      width={1280}
      height={Math.round(1280 * r)}
      alt={alt ?? img.alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
