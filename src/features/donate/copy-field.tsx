import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** A labelled value (e.g. account number, IFSC) with a copy-to-clipboard button. */
export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — user can still select the text */
    }
  }
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{label}</dt>
        <dd className="mt-0.5 font-mono text-[0.95rem] break-all text-ink select-all">{value}</dd>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-brand transition-colors hover:bg-brand hover:text-white"
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      </button>
    </div>
  );
}
