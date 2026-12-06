import { Img } from "~/components/shared/img";
import { cn } from "~/lib/cn";
import { isUploaded, type GalleryEntry } from "./uploaded-photos";

interface GalleryImageProps {
  item: GalleryEntry;
  ratio?: "16/9" | "4/3" | "3/2" | "1/1" | "3/4";
  sizes?: string;
  className?: string;
}

/**
 * A gallery photo. Built-in photos use the responsive <Img>; uploaded photos are a single
 * already-resized file, so a plain lazy <img> with the caption as alt text is enough.
 */
export function GalleryImage({ item, ratio, sizes, className }: GalleryImageProps) {
  if (isUploaded(item)) {
    return (
      <img
        src={item.src}
        alt={item.caption}
        loading="lazy"
        decoding="async"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  return <Img id={item.image} ratio={ratio} sizes={sizes} className={className} />;
}
