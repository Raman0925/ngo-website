import { Clock, Heart } from "lucide-react";
import type { MouseEvent } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/blog-post";
import { NotFoundView } from "~/components/layout/not-found-view";
import { Breadcrumbs } from "~/components/layout/page-header";
import { PostCard } from "~/components/sections/cards";
import { Img } from "~/components/shared/img";
import { Avatar } from "~/components/shared/misc";
import { headingsOf, RichText } from "~/components/shared/rich-text";
import { ShareButtons } from "~/components/shared/share-buttons";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { getPost } from "~/content/blog";
import { team } from "~/content/team";
import { relatedPosts } from "~/features/blog/search";
import { formatDate, readingTime } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import { articleLd, breadcrumbLd, seo } from "~/lib/seo";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const meta: Route.MetaFunction = ({ params }) => {
  const post = getPost(params.slug);
  if (!post)
    return seo({
      title: "Article not found",
      description: "This article could not be found.",
      path: `/blog/${params.slug}`,
      noindex: true,
    });
  const path = ROUTES.post(post.slug);
  return seo({
    title: post.title,
    description: post.description,
    path,
    image: post.image,
    type: "article",
    jsonLd: [
      articleLd({
        title: post.title,
        description: post.description,
        path,
        image: post.image,
        date: post.date,
        author: post.author,
      }),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path },
      ]),
    ],
  });
};

export default function BlogPostPage({ params }: Route.ComponentProps) {
  const post = getPost(params.slug);
  if (!post) return <NotFoundView />;
  const path = ROUTES.post(post.slug);
  const toc = headingsOf(post.body);
  const author = team.find((m) => m.name === post.author);
  const related = relatedPosts(post);

  return (
    <>
      <article>
        <header className="border-line bg-muted/60 border-b">
          <div className="container-page py-12 sm:py-16">
            <Breadcrumbs
              items={[
                { name: "Home", path: "/" },
                { name: "Blog", path: "/blog" },
                { name: post.title, path },
              ]}
            />
            <div className="text-ink-soft mt-6 flex flex-wrap items-center gap-3 text-sm">
              <Badge>{post.category}</Badge>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="flex items-center gap-1">
                <Clock aria-hidden className="size-3.5" />
                {readingTime(post.body)} min read
              </span>
            </div>
            <h1 className="mt-4 max-w-4xl text-(length:--text-h1) font-semibold">{post.title}</h1>
            <p className="text-ink-soft mt-4 max-w-3xl text-(length:--text-lead)">
              {post.description}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Avatar name={post.author} className="size-12 text-base" />
              <div>
                <p className="font-semibold">{post.author}</p>
                {author && <p className="text-ink-soft text-sm">{author.role}</p>}
              </div>
            </div>
          </div>
        </header>

        <div className="container-page py-10">
          <div className="shadow-lift overflow-hidden rounded-3xl">
            <Img id={post.image} ratio="16/9" priority sizes="(min-width: 1280px) 1216px, 100vw" />
          </div>
        </div>

        <div className="container-page grid gap-12 pb-16 lg:grid-cols-[1fr_18rem]">
          <div className="prose-page min-w-0">
            <RichText source={post.body} />
            <div className="not-prose border-line mt-12 border-t pt-6">
              <ShareButtons path={path} title={post.title} />
            </div>
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {toc.length > 0 && (
              <nav
                aria-label="Table of contents"
                className="border-line shadow-soft rounded-2xl border bg-white p-6"
              >
                <p className="font-display mb-3 text-lg font-semibold">In this article</p>
                <ol className="space-y-2 text-sm">
                  {toc.map((h) => (
                    <li key={h}>
                      <a
                        href={`#${slugify(h)}`}
                        onClick={(e) => scrollToHeading(e, h)}
                        className="text-ink-soft hover:text-brand hover:underline"
                      >
                        {h}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div className="bg-brand shadow-soft rounded-2xl p-6 text-white">
              <p className="font-display text-xl font-semibold">Support our work</p>
              <p className="mt-2 text-sm text-white/85">
                ₹1,000 funds a month of evening classes for four children. Donations qualify for
                80G.
              </p>
              <Button asChild className="mt-5 w-full">
                <Link to={ROUTES.donate}>
                  <Heart aria-hidden className="fill-current" /> Donate now
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section bg-white" aria-labelledby="related-heading">
          <div className="container-page">
            <h2 id="related-heading" className="text-(length:--text-h2) font-semibold">
              Related articles
            </h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function scrollToHeading(e: MouseEvent<HTMLAnchorElement>, text: string) {
  const target = Array.from(document.querySelectorAll(".prose-page h2")).find(
    (h) => h.textContent?.trim() === text,
  );
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}
