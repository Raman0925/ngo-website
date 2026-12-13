import { useEffect, useRef } from "react";

type Target = () => HTMLElement | null | undefined;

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
