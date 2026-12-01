import { ArrowRight, ArrowUpRight, Camera, Newspaper, PlayCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Img } from "~/components/shared/img";
import { LocalImg } from "~/components/shared/local-img";
import { Reveal } from "~/components/shared/misc";
import { Badge } from "~/components/ui/primitives";
import { pressClippings } from "~/content/press";
import { programs } from "~/content/programs";
import { workVideos } from "~/content/videos";
import { ClippingReader } from "~/features/press/clipping-reader";
import { cn } from "~/lib/cn";
import { formatDate } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import type { PressClipping } from "~/types";

/* -------------------------------- Our work -------------------------------- */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The five programs as photo tiles: two large tiles on top, three below.
 * Each tile shows how much real press and video coverage that work has.
 */
export function WorkMosaic() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {programs.map((p, i) => {
        const press = pressClippings.filter((c) => c.topic === p.cause).length;
        const videos = workVideos.filter((v) => v.topic === p.cause).length;
        const large = i < 2;
        return (
          <li
            key={p.slug}
            className={cn(
              large ? "lg:col-span-3" : "lg:col-span-2",
              // Keep the last tile full-width on two-column tablets so the grid has no gap.
              i === programs.length - 1 && "sm:col-span-2 lg:col-span-2",
            )}
          >
            <Reveal
              delay={i * 0.04}
              className="group bg-brand-dark relative isolate h-full overflow-hidden rounded-3xl"
            >
              <div
                className={cn(
                  "absolute inset-0 -z-10",
                  "transition-transform duration-700 group-hover:scale-105",
                )}
              >
                <Img
                  id={p.image}
                  ratio="4/3"
                  sizes={
                    large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"
                  }
                  alt=""
                />
              </div>
              <div className="from-brand-dark via-brand-dark/80 to-brand-dark/10 absolute inset-0 -z-10 bg-gradient-to-t" />
              <div
                className={cn(
                  "flex h-full flex-col justify-end p-6 text-white sm:p-7",
                  large ? "min-h-[22rem] lg:min-h-[26rem]" : "min-h-[20rem]",
                )}
              >
                <Badge tone="dark" className="self-start bg-white/15 backdrop-blur">
                  {p.cause}
                </Badge>
                <h3
                  className={cn(
                    "mt-3 font-semibold text-white",
                    large ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
                  )}
                >
                  <Link
                    to={ROUTES.program(p.slug)}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    {p.title.split(":")[0]}
                  </Link>
                </h3>
                <p className={cn("mt-2 text-white/85", !large && "line-clamp-3")}>{p.summary}</p>
                {(press > 0 || videos > 0) && (
                  <p className="text-gold mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                    {press > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Newspaper aria-hidden className="size-4" />
                        {plural(press, "news report", "news reports")}
                      </span>
                    )}
                    {videos > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <PlayCircle aria-hidden className="size-4" />
                        {plural(videos, "video", "videos")}
                      </span>
                    )}
                  </p>
                )}
                <span className="mt-4 inline-flex items-center gap-1.5 font-semibold">
                  See the work
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------ Recent drives ------------------------------ */

interface Drive {
  key: string;
  date: string;
  clippings: PressClipping[];
}

/** One drive is often covered by several papers on the same day — group them. */
function groupDrives(clippings: PressClipping[]): Drive[] {
  const map = new Map<string, Drive>();
  for (const c of clippings) {
    const key = `${c.date}|${c.sourceUrl ?? c.slug}`;
    const drive = map.get(key) ?? { key, date: c.date, clippings: [] };
    drive.clippings.push(c);
    map.set(key, drive);
  }
  return [...map.values()];
}

/**
 * Timeline of recent drives, told through the newspaper clippings that covered them.
 * Each clipping thumbnail opens the full-size reader.
 */
export function DrivesTimeline({ limit = 5, exclude }: { limit?: number; exclude?: string }) {
  const drives = useMemo(
    () => groupDrives(pressClippings.filter((c) => c.slug !== exclude)).slice(0, limit),
    [limit, exclude],
  );
  const items = useMemo(() => drives.flatMap((d) => d.clippings), [drives]);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ol className="border-brand/20 relative space-y-10 border-l-2 pl-6 sm:pl-10">
        {drives.map((d, i) => {
          const lead = d.clippings[0];
          if (!lead) return null;
          const outlets = [...new Set(d.clippings.map((c) => c.outlet))];
          return (
            <li key={d.key} className="relative">
              <Reveal delay={i * 0.04}>
                <span
                  aria-hidden
                  className="bg-accent ring-bg absolute top-1.5 -left-[2.05rem] size-4 rounded-full ring-4 sm:-left-[3.05rem]"
                />
                <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <p className="text-ink-soft flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                      <time dateTime={d.date}>{formatDate(d.date)}</time>
                      <Badge tone="brand">{lead.topic}</Badge>
                    </p>
                    <h3 className="mt-2 text-xl font-semibold sm:text-2xl">{lead.title}</h3>
                    <p className="text-ink-soft mt-2 max-w-2xl">{lead.summary}</p>
                    <p className="mt-3 text-sm">
                      <span className="text-ink-soft">Covered by </span>
                      <span className="font-semibold">{outlets.join(", ")}</span>
                    </p>
                  </div>
                  <ul className="flex gap-3" aria-label="Newspaper clippings">
                    {d.clippings.map((c) => {
                      const index = items.indexOf(c);
                      return (
                        <li key={c.slug}>
                          <button
                            type="button"
                            onClick={() => setOpen(index)}
                            className="group border-line bg-muted shadow-soft hover:shadow-lift focus-visible:ring-brand block w-24 overflow-hidden rounded-xl border transition-shadow focus-visible:ring-2 focus-visible:outline-none sm:w-28"
                          >
                            <span className="block aspect-[3/4] overflow-hidden">
                              <LocalImg
                                image={c.image}
                                alt={`Read the ${c.outlet} clipping: ${c.title}`}
                                sizes="112px"
                                className="object-top transition-transform duration-500 group-hover:scale-105"
                              />
                            </span>
                            <span className="text-ink block truncate px-2 py-1.5 text-xs font-semibold">
                              {c.outlet}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
      <ClippingReader items={items} index={open} onIndexChange={setOpen} />
    </>
  );
}

/* ----------------------------- Photo mosaic ----------------------------- */

const MOSAIC: { id: string; caption: string; tall?: boolean }[] = [
  { id: "kargilPlantation", caption: "Kargil Vijay Diwas plantation, Oxygen Stadium", tall: true },
  { id: "fieldRow", caption: "Planting a row of saplings in the IMT area" },
  { id: "healthCampCrowd", caption: "Free medical camp", tall: true },
  { id: "fieldWatering", caption: "Watering every sapling by hand" },
  { id: "cleanupFamily", caption: "A family joins our clean-up drive", tall: true },
  { id: "roadSafetyKids", caption: "Road-safety session with schoolchildren", tall: true },
  { id: "fieldHose", caption: "Irrigating the new plantation" },
  { id: "birdFeeder", caption: "Putting up bird feeders and water bowls", tall: true },
];

/** Masonry-style grid of real field photos and reel stills. */
export function FieldMosaic() {
  return (
    <ul className="columns-2 gap-4 md:columns-3 lg:columns-4">
      {MOSAIC.map((m) => (
        <li key={m.id} className="mb-4 break-inside-avoid">
          <figure className="group relative overflow-hidden rounded-2xl">
            <div className={m.tall ? "aspect-[3/4]" : "aspect-square"}>
              <Img
                id={m.id}
                ratio={m.tall ? "3/4" : "1/1"}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <figcaption className="from-brand-dark/85 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent p-3 pt-10 text-sm font-medium text-white">
              {m.caption}
            </figcaption>
          </figure>
        </li>
      ))}
      <li className="mb-4 break-inside-avoid">
        <Link
          to={ROUTES.gallery}
          className="bg-brand hover:bg-brand-dark flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center font-semibold text-white transition-colors"
        >
          <Camera aria-hidden className="size-8" />
          See the full gallery
          <ArrowUpRight aria-hidden className="size-5" />
        </Link>
      </li>
    </ul>
  );
}
