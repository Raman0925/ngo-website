import { ArrowRight, Handshake, Newspaper, PlayCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { LocalImg } from "~/components/shared/local-img";
import { Reveal } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { pressClippings } from "~/content/press";
import { workVideos } from "~/content/videos";
import { ClippingReader } from "~/features/press/clipping-reader";
import { formatDate } from "~/lib/format";
import { ROUTES } from "~/lib/routes";

export function RoadSafetySpotlight() {
  const clippings = pressClippings.filter((c) => c.topic === "Road Safety");
  const videoCount = workVideos.filter((v) => v.topic === "Road Safety").length;
  const lead = clippings[0];
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section bg-white" aria-labelledby="road-safety-heading">
      <div className="container-page">
        <Reveal>
          <div className="bg-brand-dark grid overflow-hidden rounded-3xl text-white lg:grid-cols-[1.3fr_1fr]">
            <div className="p-6 sm:p-10 lg:p-12">
              <p className="text-gold flex items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase">
                <Newspaper aria-hidden className="size-4" /> Road-safety news
              </p>
              <h2
                id="road-safety-heading"
                className="mt-4 text-(length:--text-h2) font-semibold text-white"
              >
                {lead ? lead.title : "Making our roads safer"}
              </h2>
              {lead && (
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
                  <time dateTime={lead.date}>{formatDate(lead.date)}</time>
                  <Badge tone="dark" className="bg-white/15">
                    {lead.outlet}
                  </Badge>
                </p>
              )}
              <p className="mt-5 max-w-xl text-(length:--text-lead) text-white/90">
                {lead
                  ? lead.summary
                  : "Filling dangerous potholes, running seat-belt and helmet drives, and teaching schoolchildren the rules of the road."}
              </p>
              {videoCount > 0 && (
                <p className="text-gold mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
                  <PlayCircle aria-hidden className="size-4" />
                  {videoCount} road-safety {videoCount === 1 ? "video" : "videos"} from our drives
                </p>
              )}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg">
                  <Link to={ROUTES.program("safer-roads")}>
                    See our road-safety work <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outlineLight">
                  <Link to={ROUTES.roadSafetyPartnership}>
                    <Handshake aria-hidden /> Partner on road safety
                  </Link>
                </Button>
              </div>
            </div>
            {lead && (
              <div className="bg-brand/40 flex items-center justify-center p-6 sm:p-10">
                <button
                  type="button"
                  onClick={() => setOpen(0)}
                  className="group shadow-lift focus-visible:ring-gold block w-full max-w-xs overflow-hidden rounded-2xl bg-white focus-visible:ring-2 focus-visible:outline-none"
                >
                  <span className="block aspect-[3/4] overflow-hidden">
                    <LocalImg
                      image={lead.image}
                      alt=""
                      sizes="320px"
                      className="object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="text-ink block px-3 py-2 text-sm font-semibold">
                    Read the {lead.outlet} clipping
                  </span>
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
      <ClippingReader items={clippings} index={open} onIndexChange={setOpen} />
    </section>
  );
}
