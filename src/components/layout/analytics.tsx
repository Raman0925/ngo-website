import { useEffect } from "react";
import { useConsent } from "~/lib/consent";

const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;

/** Loads Plausible (cookie-less analytics) only if configured AND the visitor accepted cookies. */
export function Analytics() {
  const consent = useConsent();
  useEffect(() => {
    if (!domain || consent !== "accepted" || document.getElementById("plausible")) return;
    const s = document.createElement("script");
    s.id = "plausible";
    s.defer = true;
    s.dataset.domain = domain;
    s.src = "https://plausible.io/js/script.js";
    document.head.appendChild(s);
  }, [consent]);
  return null;
}
