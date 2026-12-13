import { Button } from "~/components/ui/button";

interface LoadFailedProps {
  message: string;
  onRetry: () => void;
}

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
