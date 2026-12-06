import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Field, Input } from "~/components/ui/field";
import { MemberPhoto } from "~/features/team/member-photo";
import { ACCEPTED_PHOTO_TYPES, photoProblem } from "~/lib/supabase/media";

/** What should happen to the photo on save. */
export type PhotoChoice = { kind: "keep" } | { kind: "remove" } | { kind: "new"; file: File };

interface PhotoFieldProps {
  /** The person's name, for the initials shown when there's no photo. */
  name: string;
  /** URL of the saved photo, or "" when there is none. */
  currentUrl: string;
  choice: PhotoChoice;
  onChange: (choice: PhotoChoice) => void;
}

/** Pick, preview or remove a portrait. Nothing is uploaded until the form is saved. */
export function PhotoField({ name, currentUrl, choice, onChange }: PhotoFieldProps) {
  const [problem, setProblem] = useState("");
  // Changing the key empties the file input after "Remove photo".
  const [inputKey, setInputKey] = useState(0);
  const previewUrl = useObjectUrl(choice.kind === "new" ? choice.file : null);

  const shownUrl = choice.kind === "new" ? previewUrl : choice.kind === "keep" ? currentUrl : "";

  const pick = (file: File | undefined) => {
    if (!file) return;
    const reason = photoProblem(file);
    setProblem(reason);
    if (reason) {
      setInputKey((k) => k + 1);
      return;
    }
    onChange({ kind: "new", file });
  };

  const remove = () => {
    setProblem("");
    setInputKey((k) => k + 1);
    onChange({ kind: "remove" });
  };

  return (
    <div className="flex flex-wrap items-start gap-5 sm:col-span-2">
      <MemberPhoto
        name={name}
        photoUrl={shownUrl || undefined}
        alt={choice.kind === "new" ? "Preview of the new photo" : "Current photo"}
        className="size-20 text-xl"
      />
      <div className="min-w-56 flex-1 space-y-3">
        <Field
          id="team-photo"
          label="Photo"
          error={problem}
          hint="Optional. A JPG, PNG or WebP portrait; we shrink big photos before uploading."
        >
          {(d) => (
            <Input
              key={inputKey}
              id="team-photo"
              type="file"
              accept={ACCEPTED_PHOTO_TYPES.join(",")}
              aria-describedby={d}
              aria-invalid={Boolean(problem)}
              className="file:bg-muted cursor-pointer file:mr-3 file:rounded-full file:border-0 file:px-4 file:py-2 file:font-semibold"
              onChange={(e) => pick(e.target.files?.[0])}
            />
          )}
        </Field>
        {shownUrl ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-danger h-10"
            onClick={remove}
          >
            <Trash2 aria-hidden />
            Remove photo
          </Button>
        ) : (
          choice.kind === "remove" &&
          currentUrl && (
            <p className="text-ink-soft text-sm">
              The photo will be removed when you save. Initials will show instead.
            </p>
          )
        )}
      </div>
    </div>
  );
}

/** A temporary URL for previewing a chosen file, released when it changes or on unmount. */
function useObjectUrl(file: File | null): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}
