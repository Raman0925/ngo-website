import { Button } from "~/components/ui/button";

interface LoadFailedProps {
  /** What went wrong, in plain words. */
  message: string;
  /** Load again. */
  onRetry: () => void;
}

/** Shown in place of a list that couldn't be loaded, with a way to try again. */
export function LoadFailed({ message, onRetry }: LoadFailedProps) {
  return (
    <div role="alert" className="space-y-3">
      <p className="text-danger font-medium">{message}</p>
      <Button variant="secondary" size="sm" className="h-10" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
