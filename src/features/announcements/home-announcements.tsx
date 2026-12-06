import { ArrowRight, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ExternalLink } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/cn";
import { isInternalLink, isSafeLink, listLiveAnnouncements, type PublicAnnouncement } from "./api";

/** Wider screens fit the cards side by side; how many columns depends on how many there are. */
const GRID_COLUMNS: Record<number, string> = {
  1: "max-w-3xl",
  2: "md:grid-cols-2",
  3: "md:grid-cols-2 lg:grid-cols-3",
};

/**
 * Staff announcements near the top of the home page. Loaded in the browser after the page
 * shows (the page is prerendered), so it renders nothing while loading, when there are none,
 * when Supabase isn't set up, or when the request fails: the home page looks fine without it.
 */
export function HomeAnnouncements() {
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);

  useEffect(() => {
    let active = true;
    listLiveAnnouncements()
      .then((rows) => {
        if (active) setAnnouncements(rows);
      })
      .catch(() => {
        // Nice to have: on error the section simply stays hidden.
      });
    return () => {
      active = false;
    };
  }, []);

  if (announcements.length === 0) return null;

  return (
    <section
      aria-labelledby="announcements-heading"
      className="bg-accent-soft border-accent/15 border-b py-10 sm:py-12"
    >
      <div className="container-page">
        <h2
          id="announcements-heading"
          className="flex items-center gap-3 text-(length:--text-h3) font-semibold"
        >
          <span className="bg-accent flex size-10 shrink-0 items-center justify-center rounded-full text-white">
            <Megaphone aria-hidden className="size-5" />
          </span>
          Announcements
        </h2>
        <ul className={cn("mt-6 grid gap-4 sm:gap-5", GRID_COLUMNS[announcements.length])}>
          {announcements.map((a) => (
            <li
              key={a.id}
              className="border-line border-l-accent shadow-soft flex flex-col rounded-2xl border border-l-4 bg-white p-5 sm:p-6"
            >
              <h3 className="text-lg font-semibold">{a.title}</h3>
              <p className="text-ink-soft mt-2 flex-1 whitespace-pre-line">{a.message}</p>
              {a.link_url && a.link_label && isSafeLink(a.link_url) && (
                <AnnouncementButton url={a.link_url} label={a.link_label} />
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Pages on this site open in place; other sites open in a new tab. */
function AnnouncementButton({ url, label }: { url: string; label: string }) {
  const content = (
    <>
      {label}
      <ArrowRight aria-hidden />
    </>
  );
  return (
    // Labels can be up to 40 characters, so let them wrap on narrow phones.
    <Button
      asChild
      variant="primary"
      className="mt-5 h-auto min-h-11 self-start py-2 text-left whitespace-normal"
    >
      {isInternalLink(url) ? (
        <Link to={url}>{content}</Link>
      ) : (
        <ExternalLink href={url}>{content}</ExternalLink>
      )}
    </Button>
  );
}
