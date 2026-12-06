import { Avatar } from "~/components/shared/misc";
import { cn } from "~/lib/cn";

interface MemberPhotoProps {
  name: string;
  /** Full photo URL; without one, the person's initials are shown. */
  photoUrl?: string;
  /** Size classes, e.g. "size-16". */
  className?: string;
  /** Defaults to the person's name. Pass "" when the name is right next to the photo. */
  alt?: string;
}

/** A round portrait, or the initials avatar when there's no photo. */
export function MemberPhoto({ name, photoUrl, className, alt = name }: MemberPhotoProps) {
  if (!photoUrl) return <Avatar name={name} className={className} />;
  return (
    <img
      src={photoUrl}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("bg-muted aspect-square shrink-0 rounded-full object-cover", className)}
    />
  );
}
