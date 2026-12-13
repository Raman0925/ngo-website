import { ArrowUp, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { whatsappUrl } from "~/lib/contact-links";
import { useConsent, setConsent } from "~/lib/consent";
import { cn } from "~/lib/cn";

export function SkipLink() {
  return (
    <a
      href="#main"
      className="bg-brand shadow-lift fixed top-3 left-3 z-[60] -translate-y-24 rounded-full px-5 py-3 font-semibold text-white transition-transform focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-3">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={cn(
          "text-brand shadow-lift hover:bg-brand inline-flex size-11 items-center justify-center rounded-full bg-white transition-all hover:text-white",
          showTop ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        <ArrowUp aria-hidden className="size-5" />
      </button>
      <a
        href={whatsappUrl(`Hello ${site.name}! I'd like to know more about your work.`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (opens in a new tab)"
        className="shadow-lift inline-flex size-14 items-center justify-center rounded-full bg-[#128C4A] text-white transition-transform hover:scale-105"
      >
        <MessageCircle aria-hidden className="size-7" />
      </a>
    </div>
  );
}

export function CookieBanner() {
  const consent = useConsent();
  if (consent !== "unset") return null;
  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="border-line shadow-lift fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border bg-white p-5 sm:flex sm:items-center sm:gap-6"
    >
      <p className="text-ink-soft text-sm">
        We use only essential cookies, plus privacy-friendly analytics if you allow it — no
        advertising trackers.{" "}
        <Link to="/cookies" className="text-brand font-semibold underline">
          Cookie policy
        </Link>
      </p>
      <div className="mt-4 flex shrink-0 gap-2 sm:mt-0">
        <Button size="sm" variant="secondary" onClick={() => setConsent("declined")}>
          Decline
        </Button>
        <Button size="sm" variant="brand" onClick={() => setConsent("accepted")}>
          Accept
        </Button>
      </div>
    </div>
  );
}
