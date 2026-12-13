import { Avatar } from "~/components/shared/misc";
import { cn } from "~/lib/cn";

interface MemberPhotoProps {
  name: string;
  photoUrl?: string;
  className?: string;
  alt?: string;
}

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
