import { Heart, MapPin, Quote } from "lucide-react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/story-detail";
import { NotFoundView } from "~/components/layout/not-found-view";
import { Breadcrumbs } from "~/components/layout/page-header";
import { StoryCard } from "~/components/sections/cards";
import { Img } from "~/components/shared/img";
import { ShareButtons } from "~/components/shared/share-buttons";
import { Button } from "~/components/ui/button";
import { getProgram } from "~/content/programs";
import { site } from "~/content/site";
import { getStory, stories } from "~/content/stories";
import { formatDate } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import { articleLd, breadcrumbLd, seo } from "~/lib/seo";

export const meta: Route.MetaFunction = ({ params }) => {
  const s = getStory(params.slug);
  if (!s)
    return seo({
      title: "Page not found",
      description: "This story could not be found.",
      path: `/stories/${params.slug}`,
      noindex: true,
    });
  const path = ROUTES.story(s.slug);
  return seo({
    title: s.title,
    description: s.excerpt,
    path,
    image: s.image,
    type: "article",
    jsonLd: [
      articleLd({
        title: s.title,
        description: s.excerpt,
        path,
        image: s.image,
        date: s.date,
        author: site.name,
      }),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Stories", path: ROUTES.stories },
        { name: s.title, path },
      ]),
    ],
  });
};

export default function StoryDetailPage() {
  const { slug = "" } = useParams();
  const s = getStory(slug);
  if (!s) return <NotFoundView />;
  const program = s.program ? getProgram(s.program) : undefined;
  const path = ROUTES.story(s.slug);
  const more = stories.filter((x) => x.slug !== s.slug).slice(0, 3);

  return (
    <article>
      <header className="container-page pt-10 sm:pt-14">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Stories", path: ROUTES.stories },
            { name: s.name, path },
          ]}
        />
        <div className="mx-auto mt-8 max-w-3xl text-center">
          {program && (
            <Link
              to={ROUTES.program(program.slug)}
              className="text-accent text-sm font-bold tracking-[0.14em] uppercase hover:underline"
            >
              {program.title}
            </Link>
          )}
          <h1 className="mt-3 text-(length:--text-h1) font-semibold">{s.title}</h1>
          <p className="text-ink-soft mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1">
              <MapPin aria-hidden className="text-accent size-4" />
              {s.location}
            </span>
            <time dateTime={s.date}>{formatDate(s.date)}</time>
          </p>
        </div>
        <div className="shadow-lift mx-auto mt-10 max-w-5xl overflow-hidden rounded-3xl">
          <Img id={s.image} ratio="16/9" priority sizes="(min-width: 1024px) 64rem, 100vw" />
        </div>
      </header>

      <div className="container-page section pt-12!">
        <div className="prose-page mx-auto">
          <p className="text-(length:--text-lead) font-medium">{s.excerpt}</p>
          {s.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {s.quote && (
            <blockquote className="bg-brand-soft my-10 rounded-2xl p-8 not-italic">
              <Quote aria-hidden className="text-accent size-8" />
              <p className="font-display text-brand-dark mt-3 text-2xl leading-snug">“{s.quote}”</p>
              <footer className="text-ink-soft mt-3 text-sm font-semibold">— {s.name}</footer>
            </blockquote>
          )}
          <p className="text-ink-soft text-sm">
            Based on our volunteers' accounts and local newspaper reports. Photos are from Sahas
            drives.
          </p>
          <div className="border-line mt-8 border-t pt-6">
            <ShareButtons path={path} title={s.title} />
          </div>
        </div>
        <div className="bg-accent-soft mx-auto mt-12 max-w-3xl rounded-3xl p-8 text-center">
          <h2 className="text-(length:--text-h3) font-semibold">Help fund the next drive</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to={ROUTES.donate}>
                <Heart aria-hidden className="fill-current" /> Donate now
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to={ROUTES.volunteer}>Join a drive</Link>
            </Button>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="section bg-white" aria-labelledby="more-stories">
          <div className="container-page">
            <h2 id="more-stories" className="text-(length:--text-h2) font-semibold">
              More stories
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => (
                <StoryCard key={x.slug} story={x} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
