import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Link } from "react-router";
import { Img } from "~/components/shared/img";
import { Badge, ProgressBar } from "~/components/ui/primitives";
import { formatDate, formatINR, percent, readingTime } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import type { BlogPost, Campaign, Program, Story } from "~/types";

const cardBase =
  "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift";
const stretched = "after:absolute after:inset-0 after:content-['']";

const sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

export function ProgramCard({
  program,
  headingLevel = "h3",
}: {
  program: Program;
  headingLevel?: "h2" | "h3";
}) {
  const H = headingLevel;
  return (
    <article className={cardBase}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Img
          id={program.image}
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <Badge tone="dark" className="absolute top-4 left-4">
          {program.cause}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <H className="text-xl font-semibold">
          <Link to={ROUTES.program(program.slug)} className={stretched}>
            {program.title}
          </Link>
        </H>
        <p className="text-ink-soft mt-3 flex-1">{program.summary}</p>
        <span className="text-brand mt-5 inline-flex items-center gap-1.5 font-semibold">
          Learn more{" "}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </article>
  );
}

export function StoryCard({ story }: { story: Story }) {
  return (
    <article className={cardBase}>
      <div className="aspect-[3/2] overflow-hidden">
        <Img
          id={story.image}
          ratio="3/2"
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-ink-soft flex items-center gap-1.5 text-sm">
          <MapPin aria-hidden className="text-accent size-4" />
          {story.location}
        </p>
        <h3 className="mt-2 text-xl font-semibold">
          <Link to={ROUTES.story(story.slug)} className={stretched}>
            {story.title}
          </Link>
        </h3>
        <p className="text-ink-soft mt-3 flex-1">{story.excerpt}</p>
      </div>
    </article>
  );
}

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <article className={cardBase}>
      <div className="aspect-[16/9] overflow-hidden">
        <Img
          id={post.image}
          ratio="16/9"
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="text-ink-soft flex flex-wrap items-center gap-3 text-sm">
          <Badge>{post.category}</Badge>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="flex items-center gap-1">
            <Clock aria-hidden className="size-3.5" />
            {readingTime(post.body)} min read
          </span>
        </div>
        <h3 className="mt-3 text-xl font-semibold">
          <Link to={ROUTES.post(post.slug)} className={stretched}>
            {post.title}
          </Link>
        </h3>
        <p className="text-ink-soft mt-3 line-clamp-3 flex-1">{post.description}</p>
      </div>
    </article>
  );
}

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const pct = percent(campaign.raised, campaign.goal);
  return (
    <article className={cardBase}>
      <div className="aspect-[3/2] overflow-hidden">
        <Img
          id={campaign.image}
          ratio="3/2"
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-semibold">
          <Link to={ROUTES.campaign(campaign.slug)} className={stretched}>
            {campaign.title}
          </Link>
        </h3>
        <p className="text-ink-soft mt-3 flex-1">{campaign.summary}</p>
        <div className="mt-5 space-y-2">
          <ProgressBar
            value={campaign.raised}
            max={campaign.goal}
            label={`${campaign.title} funding progress`}
          />
          <p className="flex justify-between text-sm">
            <span>
              <strong className="text-ink">{formatINR(campaign.raised)}</strong>{" "}
              <span className="text-ink-soft">of {formatINR(campaign.goal)}</span>
            </span>
            <span className="text-accent font-semibold">{pct}%</span>
          </p>
        </div>
      </div>
    </article>
  );
}
