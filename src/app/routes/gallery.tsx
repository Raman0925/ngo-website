import { Instagram } from "lucide-react";
import { useMemo, useState } from "react";
import type { Route } from "./+types/gallery";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { ExternalLink, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { gallery, galleryVideos } from "~/content/misc";
import { INSTAGRAM_PROFILE, workVideos } from "~/content/videos";
import { GalleryImage } from "~/features/gallery/gallery-image";
import { Lightbox } from "~/features/gallery/lightbox";
import { LiteYouTube } from "~/features/gallery/lite-youtube";
import { entryKey, useUploadedPhotos, type GalleryEntry } from "~/features/gallery/uploaded-photos";
import { VideoWall } from "~/features/videos/video-wall";
import { cn } from "~/lib/cn";
import { breadcrumbLd, seo } from "~/lib/seo";
import type { GalleryItem } from "~/types";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Gallery", path: "/gallery" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Photo & Video Gallery — Our Work in the Field",
    description:
      "Photos and 40+ videos of Sahas Welfare Society at work — plantation drives, free health camps, road-safety drives and clean-ups.",
    path: "/gallery",
    image: "fieldTeam",
    jsonLd: [breadcrumbLd(crumbs)],
  });

const albums: ("All" | GalleryItem["album"])[] = [
  "All",
  "Education",
  "Health",
  "Community",
  "Events",
  "Environment",
];
/** Vary aspect ratios for a natural masonry rhythm. */
const ratios = ["4/3", "3/4", "1/1", "3/2"] as const;

export default function Gallery() {
  const [album, setAlbum] = useState<(typeof albums)[number]>("All");
  // Photos uploaded from /admin come first; the built-in photos follow.
  const uploaded = useUploadedPhotos();
  const items = useMemo(() => {
    const all: GalleryEntry[] = [...uploaded, ...gallery];
    return album === "All" ? all : all.filter((g) => g.album === album);
  }, [album, uploaded]);
  // Remember the open photo by key, not position: uploads arriving late shift the positions.
  const [openKey, setOpenKey] = useState<string | null>(null);
  const openIndex = items.findIndex((item) => entryKey(item) === openKey);
  const setOpen = (index: number | null) => {
    const item = index === null ? undefined : items[index];
    setOpenKey(item ? entryKey(item) : null);
  };

  return (
    <>
      <PageHeader
        title="Gallery"
        eyebrow="Moments from the field"
        intro="Real moments from our plantation drives, health camps, clean-ups and community work — plus videos of the team in action."
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by album">
            {albums.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={album === a}
                onClick={() => setAlbum(a)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                  album === a
                    ? "border-brand bg-brand text-white"
                    : "border-line text-ink-soft hover:border-brand hover:text-brand bg-white",
                )}
              >
                {a}
              </button>
            ))}
          </div>

          <ul className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {items.map((item, i) => {
              const ratio = ratios[i % ratios.length] ?? "4/3";
              return (
                <li key={entryKey(item)} className="mb-5 break-inside-avoid">
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    className="group shadow-soft relative block w-full overflow-hidden rounded-2xl"
                    aria-label={`Open image: ${item.caption}`}
                    style={{ aspectRatio: ratio }}
                  >
                    <GalleryImage
                      item={item}
                      ratio={ratio}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="from-ink/80 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent p-4 text-left text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {item.caption}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="videos" className="section scroll-mt-24 bg-white">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Watch"
              title="Videos of our work"
              intro="Short films from the field — plantation drives, health camps, road-safety drives and clean-ups, streamed from our Instagram."
            />
            <Button asChild variant="secondary">
              <ExternalLink href={INSTAGRAM_PROFILE}>
                <Instagram aria-hidden /> @sahas_welfare_society
              </ExternalLink>
            </Button>
          </div>

          {galleryVideos.length > 0 && (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {galleryVideos.map((v) => (
                <div key={v.youtubeId}>
                  <LiteYouTube id={v.youtubeId} title={v.title} />
                  <p className="mt-3 font-semibold">{v.title}</p>
                </div>
              ))}
            </div>
          )}

          <VideoWall videos={workVideos} className="mt-10" />
        </div>
      </section>

      <Lightbox items={items} index={openIndex === -1 ? null : openIndex} onIndexChange={setOpen} />
      <CtaBand />
    </>
  );
}
