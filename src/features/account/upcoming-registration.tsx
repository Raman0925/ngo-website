import { CalendarX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import type { MyRegistration } from "./api";
import { DriveSummary } from "./drive-summary";
import { useCancelRegistration } from "./queries";

interface UpcomingItemProps {
  registration: MyRegistration;
  onCancelled: (registration: MyRegistration) => void;
  onError: (message: string) => void;
}

/** An upcoming registration with a two-step "Cancel" (asks to confirm first). */
export function UpcomingItem({ registration, onCancelled, onError }: UpcomingItemProps) {
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelRegistration();
  const itemRef = useRef<HTMLLIElement>(null);
  // Set by the handlers below; after the next render, focus goes to the item's first button
  // ("Yes, cancel" when asking, "Cancel" otherwise) so keyboard users don't lose their place.
  const pendingFocus = useRef(false);

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    itemRef.current?.querySelector("button")?.focus();
  });

  const ask = (value: boolean) => {
    pendingFocus.current = true;
    setConfirming(value);
  };

  const busy = cancel.isPending;
  const confirm = async () => {
    try {
      await cancel.mutateAsync(registration.id);
      onCancelled(registration);
    } catch {
      ask(false);
      onError(
        "We couldn't cancel this registration. The drive may have already started — message us on WhatsApp.",
      );
    }
  };

  const title = registration.drive?.title ?? "this drive";
  return (
    <li
      ref={itemRef}
      className="border-line shadow-soft flex flex-col gap-4 rounded-2xl border bg-white p-5 sm:flex-row sm:items-start sm:justify-between"
    >
      <DriveSummary registration={registration} />
      {confirming ? (
        <div role="group" aria-label={`Cancel ${title}?`} className="shrink-0 sm:text-right">
          <p className="text-sm font-semibold">Cancel your spot?</p>
          <div className="mt-2 flex gap-2">
            <Button type="button" size="sm" onClick={confirm} disabled={busy}>
              Yes, cancel
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => ask(false)}
              disabled={busy}
            >
              Keep my spot
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="shrink-0"
          onClick={() => ask(true)}
          aria-label={`Cancel registration for ${title}`}
        >
          <CalendarX aria-hidden /> Cancel
        </Button>
      )}
    </li>
  );
}
