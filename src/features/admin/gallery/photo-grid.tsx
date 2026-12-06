import { Pencil, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import type { GalleryPhoto } from "~/lib/supabase/database.types";
import { mediaUrl } from "~/lib/supabase/media";

interface PhotoGridProps {
  /** Newest first. */
  photos: GalleryPhoto[];
  onEdit: (photo: GalleryPhoto) => void;
  onDelete: (photo: GalleryPhoto) => void;
}

/** Uploaded gallery photos as cards: thumbnail, caption, album, and Edit / Delete. */
export function PhotoGrid({ photos, onEdit, onDelete }: PhotoGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}

function PhotoCard({
  photo,
  onEdit,
  onDelete,
}: { photo: GalleryPhoto } & Omit<PhotoGridProps, "photos">) {
  // Screen readers hear "Edit <caption>" rather than a row of identical "Edit" buttons.
  const which = <span className="sr-only"> {photo.caption}</span>;
  return (
    <li className="border-line bg-surface shadow-soft overflow-hidden rounded-2xl border">
      {/* The caption is right below, so the thumbnail itself needs no alt text here. */}
      <img
        src={mediaUrl(photo.photo_path)}
        alt=""
        loading="lazy"
        decoding="async"
        className="bg-muted aspect-[4/3] w-full object-cover"
      />
      <div className="space-y-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-ink-soft text-xs font-semibold">{photo.album}</span>
          {!photo.published && <Badge tone="neutral">Hidden</Badge>}
        </div>
        <p className="font-semibold">{photo.caption}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="ghost" size="sm" className="h-10" onClick={() => onEdit(photo)}>
            <Pencil aria-hidden />
            Edit{which}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger h-10"
            onClick={() => onDelete(photo)}
          >
            <Trash2 aria-hidden />
            Delete{which}
          </Button>
        </div>
      </div>
    </li>
  );
}
