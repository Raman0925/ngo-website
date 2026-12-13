import type { Drive } from "~/lib/supabase/database.types";
import { ConfirmDialog } from "./confirm-dialog";

interface ConfirmDeleteProps {
  drive: Drive | null;
  onConfirm: (drive: Drive) => Promise<void>;
  onClose: () => void;
}

export function ConfirmDelete({ drive, onConfirm, onClose }: ConfirmDeleteProps) {
  return (
    <ConfirmDialog
      open={drive !== null}
      title="Delete this drive?"
      description={
        <>
          “{drive?.title}” and all its registrations will be deleted for good. This can't be undone.
        </>
      }
      confirmLabel="Delete drive"
      onConfirm={async () => {
        if (drive) await onConfirm(drive);
      }}
      onClose={onClose}
    />
  );
}
