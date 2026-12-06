import { useRef, useState, type ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { usePendingFocus } from "./use-pending-focus";

interface ConfirmDialogProps {
  open: boolean;
  /** e.g. "Delete this job?" */
  title: string;
  /** What will happen, in plain words. */
  description: ReactNode;
  /** e.g. "Delete job". The busy label is "Deleting…". */
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** "Are you sure?" before something that can't be undone. Shows the error if it fails. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();

  const close = () => {
    setError("");
    onClose();
  };

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      focusLater(() => errorRef.current);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent className="w-[min(94vw,28rem)] p-6 pt-8">
        <DialogTitle className="pr-10 text-(length:--text-h3) font-semibold">{title}</DialogTitle>
        <DialogDescription className="text-ink-soft mt-3">{description}</DialogDescription>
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
            {busy ? "Deleting…" : confirmLabel}
          </Button>
          <Button variant="ghost" onClick={close}>
            Keep it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
