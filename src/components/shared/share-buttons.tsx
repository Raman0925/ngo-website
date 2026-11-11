import { Check, Copy, Facebook, Linkedin, MessageCircle, Twitter } from "lucide-react";
import { useState } from "react";
import { absoluteUrl } from "~/lib/seo";

/** Share the current page on WhatsApp, Facebook, LinkedIn, X, or copy the link. */
export function ShareButtons({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl(path);
  const enc = encodeURIComponent;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: MessageCircle },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, Icon: Facebook },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, Icon: Linkedin },
    { label: "X", href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}`, Icon: Twitter },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-semibold text-ink-soft">Share:</span>
      {links.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${label} (opens in a new tab)`}
          className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-brand transition-colors hover:bg-brand hover:text-white"
        >
          <Icon aria-hidden className="size-4" />
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy link"
        className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-brand transition-colors hover:bg-brand hover:text-white"
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
