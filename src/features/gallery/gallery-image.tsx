import { Img } from "~/components/shared/img";
import { cn } from "~/lib/cn";
import { isUploaded, type GalleryEntry } from "./uploaded-photos";

interface GalleryImageProps {
  item: GalleryEntry;
  ratio?: "16/9" | "4/3" | "3/2" | "1/1" | "3/4";
  sizes?: string;
  className?: string;
}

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
