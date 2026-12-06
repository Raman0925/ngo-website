import { useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import type { Drive } from "~/lib/supabase/database.types";
import { usePendingFocus } from "./use-pending-focus";

interface ConfirmDeleteProps {
  /** The drive to delete, or null when the dialog is closed. */
  drive: Drive | null;
  onConfirm: (drive: Drive) => Promise<void>;
  onClose: () => void;
}

/** "Are you sure?" before deleting a drive and all its registrations. */
export function ConfirmDelete({ drive, onConfirm, onClose }: ConfirmDeleteProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();

  const close = () => {
    setError("");
    onClose();
  };

  const confirm = async () => {
    if (!drive) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm(drive);
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the drive.");
      focusLater(() => errorRef.current);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={drive !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="w-[min(94vw,28rem)] p-6 pt-8">
        <DialogTitle className="pr-10 text-(length:--text-h3) font-semibold">
          Delete this drive?
        </DialogTitle>
        <DialogDescription className="text-ink-soft mt-3">
          “{drive?.title}” and all its registrations will be deleted for good. This can't be undone.
        </DialogDescription>
        <p
          ref={errorRef}
          tabIndex={-1}
          aria-live="polite"
          className="text-danger mt-3 text-sm font-medium outline-none"
        >
          {error}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row-reverse">
          <Button
            className="bg-danger hover:bg-danger/90"
            disabled={busy}
            onClick={() => void confirm()}
          >
            {busy ? "Deleting…" : "Delete drive"}
          </Button>
          <Button variant="ghost" onClick={close}>
            Keep it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
