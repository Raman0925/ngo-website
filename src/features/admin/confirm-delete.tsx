import type { Drive } from "~/lib/supabase/database.types";
import { ConfirmDialog } from "./confirm-dialog";

interface ConfirmDeleteProps {
  /** The drive to delete, or null when the dialog is closed. */
  drive: Drive | null;
  onConfirm: (drive: Drive) => Promise<void>;
  onClose: () => void;
}

/** "Are you sure?" before deleting a drive and all its registrations. */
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
