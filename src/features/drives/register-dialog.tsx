import type { User } from "@supabase/supabase-js";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import type { Drive } from "~/lib/supabase/database.types";
import { RegistrationForm } from "./registration-form";
import { RegistrationSuccess } from "./registration-success";
import { formatDriveWhen, type RegistrationValues } from "./shared";

interface RegisterDialogProps {
  drive: Drive;
  /** Spots still free, or null when the drive has no limit. */
  spotsLeft: number | null;
  user: User | null;
  onRegistered: (driveId: string, people: number) => void;
}

/** "Register" button that opens the form in a dialog, then shows the success view. */
export function RegisterDialog({ drive, spotsLeft, user, onRegistered }: RegisterDialogProps) {
  const [registered, setRegistered] = useState<RegistrationValues | null>(null);

  const handleRegistered = (values: RegistrationValues) => {
    setRegistered(values);
    onRegistered(drive.id, values.partySize);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {registered ? (
          <Button variant="secondary" className="w-full">
            <CheckCircle2 aria-hidden /> You&apos;re registered
          </Button>
        ) : (
          <Button className="w-full">Register</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[min(94vw,32rem)] overflow-auto p-6 sm:p-8">
        <DialogTitle className="font-display pr-10 text-2xl leading-tight font-semibold">
          {drive.title}
        </DialogTitle>
        <DialogDescription className="text-ink-soft mt-1">
          {formatDriveWhen(drive.starts_at, drive.ends_at)} · {drive.place}
        </DialogDescription>
        <div className="mt-6">
          {registered ? (
            <RegistrationSuccess
              drive={drive}
              partySize={registered.partySize}
              signedIn={user !== null}
            />
          ) : (
            <RegistrationForm
              driveId={drive.id}
              spotsLeft={spotsLeft}
              user={user}
              onRegistered={handleRegistered}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
