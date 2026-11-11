import { useSyncExternalStore } from "react";

export type Consent = "unset" | "accepted" | "declined";
const KEY = "sahas-cookie-consent";
const EVENT = "sahas-consent-change";

function read(): Consent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "accepted" || v === "declined" ? v : "unset";
  } catch {
    return "unset";
  }
}

export function setConsent(value: Exclude<Consent, "unset">): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* storage blocked — consent applies for this page view only */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Current consent. Returns "accepted" during prerender so the banner is not baked into static HTML. */
export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, read, () => "accepted");
}
