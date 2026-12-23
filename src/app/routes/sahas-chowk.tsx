import { Construction, Droplets, Lightbulb, MapPin, Newspaper, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Img } from "~/components/shared/img";
import { ExternalLink, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { pressClippings } from "~/content/press";
import { workVideos } from "~/content/videos";
import { PressWall } from "~/features/press/press-wall";
import { VideoWall } from "~/features/videos/video-wall";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const MAP_LINK = "https://maps.app.goo.gl/vr9aDK3sHw9dPiHN8";
const MAP_EMBED = "https://www.google.com/maps?q=28.8854506,76.6577771&z=17&output=embed";
const REELS = ["DgClkBjshlg", "DfC3MDVu3IY", "De6j70dOKl_"];
const CLIPPINGS = [
  "punjab-kesari-2026-10-26-sahas-chowk-plant-care",
  "bhaskar-2026-10-26-chowk-cleanliness-plant-care",
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Programs", path: ROUTES.programs },
  { name: "Safer Roads", path: ROUTES.program("safer-roads") },
  { name: "SAHAS Chowk", path: ROUTES.sahasChowk },
];

export function meta() {
  return seo({
    title: "SAHAS Chowk: the IMT Roundabout We Adopted",
    description:
      "SAHAS Welfare Society looks after SAHAS Chowk, a roundabout in IMT: reflector boards, kerb repairs, trimmed plants and regular clean-ups. Find it on Google Maps.",
    path: ROUTES.sahasChowk,
    image: "chowkKerbRepair",
    jsonLd: [breadcrumbLd(crumbs)],
  });
}

const work = [
  {
    Icon: Lightbulb,
    title: "Reflector boards",
    text: "Our boards on the roundabout catch the light, to help drivers spot it after dark.",
  },
  {
    Icon: Construction,
    title: "Kerb repairs",
    text: "Volunteers patch the broken kerb wall around the roundabout.",
  },
  {
    Icon: Droplets,
    title: "Plants trimmed and watered",
    text: "We come back to trim, weed and water the plants growing here.",
  },
  {
    Icon: Trash2,
    title: "Regular clean-ups",
    text: "We clear waste from the chowk and the area around it.",
  },
];

export default function SahasChowkPage() {
  const [showMap, setShowMap] = useState(false);
  const videos = workVideos.filter((v) => REELS.includes(v.id));
  const clippings = pressClippings.filter((c) => CLIPPINGS.includes(c.slug));

  return (
    <>
      <PageHeader
        eyebrow="Safer Roads"
        title="SAHAS Chowk, the roundabout we adopted"
        intro="We look after this junction in IMT, so it is easier to see at night, tidier and greener for everyone who passes."
        image="maintainedSign"
        crumbs={crumbs}
      >
        <Button asChild size="lg">
          <a href={MAP_LINK} target="_blank" rel="noopener noreferrer">
            <MapPin aria-hidden /> Find it on Google Maps
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
        <Button asChild size="lg" variant="outlineLight">
          <Link to={ROUTES.roadSafetyPartnership}>Partner on road safety</Link>
        </Button>
      </PageHeader>

      <section className="section" aria-labelledby="chowk-work-heading">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeading
              id="chowk-work-heading"
              eyebrow="What we do here"
              title="We keep coming back to it"
            />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {work.map(({ Icon, title, text }) => (
                <li key={title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
                  <Icon aria-hidden className="text-accent size-8" />
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="text-ink-soft mt-2">{text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl">
            <Img
              id="chowkKerbRepair"
              ratio="1/1"
              sizes="(min-width: 1024px) 384px, 90vw"
              className="object-top"
            />
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="chowk-map-heading">
        <div className="container-page">
          <SectionHeading
            id="chowk-map-heading"
            eyebrow="On the map"
            title="SAHAS Chowk is on Google Maps"
            intro="Passing through IMT? Come and see it for yourself."
          />
          <div className="border-line bg-brand-soft/60 mt-8 flex h-96 items-center justify-center overflow-hidden rounded-3xl border">
            {showMap ? (
              <iframe
                src={MAP_EMBED}
                title="Map showing SAHAS Chowk, IMT Rohtak"
                className="size-full border-0"
              />
            ) : (
              <div className="p-6 text-center">
                <MapPin aria-hidden className="text-accent mx-auto size-12" />
                <p className="mt-3 text-lg font-semibold">SAHAS Chowk, IMT Rohtak, Haryana</p>
                <Button
                  type="button"
                  variant="brand"
                  className="mt-5"
                  onClick={() => setShowMap(true)}
                >
                  Show the map
                </Button>
                <p className="text-ink-soft mt-3 text-xs">Loads a map from Google.</p>
              </div>
            )}
          </div>
          <p className="mt-4">
            <ExternalLink href={MAP_LINK} className="text-brand font-semibold underline">
              Open in Google Maps
            </ExternalLink>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="chowk-videos-heading">
        <div className="container-page">
          <SectionHeading id="chowk-videos-heading" eyebrow="Watch" title="The work, on video" />
          <VideoWall videos={videos} filterable={false} pageSize={4} className="mt-10" />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="chowk-news-heading">
        <div className="container-page">
          <p className="text-accent mb-3 flex items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase">
            <Newspaper aria-hidden className="size-4" /> In the news
          </p>
          <h2 id="chowk-news-heading" className="text-(length:--text-h2) font-semibold">
            What the papers said
          </h2>
          <PressWall clippings={clippings} filterable={false} className="mt-10" />
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="bg-accent-soft rounded-3xl p-8 text-center sm:p-12">
            <h2 className="text-(length:--text-h2) font-semibold">
              Want a roundabout near you looked after?
            </h2>
            <p className="text-ink-soft mx-auto mt-3 max-w-xl">
              Companies in IMT can fund the boards, repairs and planting, and send their teams to
              join in.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link to={ROUTES.roadSafetyPartnership}>See our road-safety proposal</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
