import { useEffect, useRef } from "react";

/**
 * Why a form couldn't be saved. Focus moves to it each time a new message appears, so
 * keyboard and screen-reader users notice. Renders nothing when `message` is empty.
 */
export function FormError({ message }: { message: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message) ref.current?.focus();
  }, [message]);

  if (!message) return null;
  return (
    <p
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="text-danger text-sm font-medium outline-none"
    >
      {message}
    </p>
  );
}
