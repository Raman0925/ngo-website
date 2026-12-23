import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  }
  return (
    <div className="border-line flex items-center justify-between gap-3 border-b py-3 last:border-b-0">
      <div className="min-w-0">
        <dt className="text-ink-soft text-xs font-semibold tracking-wide uppercase">{label}</dt>
        <dd className="text-ink mt-0.5 font-mono text-[0.95rem] wrap-anywhere select-all">
          {value}
        </dd>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        className="border-line text-brand hover:bg-brand inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-white transition-colors hover:text-white"
      >
        {copied ? (
          <Check aria-hidden className="size-4" />
        ) : (
          <Copy aria-hidden className="size-4" />
        )}
      </button>
    </div>
  );
}
