import { useEffect, useRef } from "react";

type Target = () => HTMLElement | null | undefined;

/**
 * Move focus after the next render. Call the returned function in an event handler with a way
 * to find the element (which may not exist yet); focus moves once React has rendered.
 * Focus only moves when a handler asked for it, so page load and StrictMode re-runs never
 * steal focus.
 */
export function usePendingFocus() {
  const pending = useRef<Target | null>(null);

  useEffect(() => {
    if (!pending.current) return;
    const target = pending.current();
    pending.current = null;
    target?.focus();
  });

  return (target: Target) => {
    pending.current = target;
  };
}
