import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import type { Route } from "./+types/blog";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { PostCard } from "~/components/sections/cards";
import { EmptyState } from "~/components/shared/misc";
import { Pagination } from "~/components/shared/pagination";
import { blogCategories, posts } from "~/content/blog";
import { allTags, filterPosts, searchPosts } from "~/features/blog/search";
import { cn } from "~/lib/cn";
import { breadcrumbLd, seo } from "~/lib/seo";

const PER_PAGE = 6;
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Blog & News", path: "/blog" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Blog & News",
    description: "Stories, updates and lessons from Sahas Welfare Society's drives in Haryana.",
    path: "/blog",
    image: "fieldPlanting",
    noindex: posts.length === 0,
    jsonLd: [breadcrumbLd(crumbs)],
  });

const chip = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
    active
      ? "border-brand bg-brand text-white"
      : "border-line bg-white text-ink-soft hover:border-brand hover:text-brand",
  );

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);

  const results = useMemo(
    () => filterPosts(searchPosts(query), category, tag),
    [query, category, tag],
  );
  const totalPages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = results.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const updateQuery = (q: string) => {
    setQuery(q);
    setPage(1);
    const next = new URLSearchParams(params);
    if (q) next.set("q", q);
    else next.delete("q");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <PageHeader
        title="Blog & News"
        eyebrow="Insights from the field"
        intro="Stories, updates and lessons from our drives."
        crumbs={crumbs}
      />
      <section className="section">
        {posts.length === 0 ? (
          <div className="container-page">
            <EmptyState title="Articles coming soon">
              We're writing up stories and lessons from our drives. Check back soon.
            </EmptyState>
          </div>
        ) : (
          <div className="container-page">
            <div className="flex flex-col gap-6">
              <form
                role="search"
                onSubmit={(e) => e.preventDefault()}
                className="relative max-w-xl"
              >
                <label htmlFor="blog-search" className="sr-only">
                  Search articles
                </label>
                <Search
                  aria-hidden
                  className="text-ink-soft pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
                />
                <input
                  id="blog-search"
                  type="search"
                  value={query}
                  onChange={(e) => updateQuery(e.target.value)}
                  placeholder="Search articles, e.g. plantation, health camp…"
                  className="border-line focus:ring-brand/30 h-12 w-full rounded-full border bg-white pr-12 pl-12 focus:ring-2 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => updateQuery("")}
                    aria-label="Clear search"
                    className="hover:bg-muted absolute top-1/2 right-3 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                )}
              </form>

              <div>
                <p className="text-ink-soft mb-2 text-sm font-semibold" id="cat-label">
                  Category
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cat-label">
                  <button
                    type="button"
                    className={chip(category === "")}
                    aria-pressed={category === ""}
                    onClick={() => {
                      setCategory("");
                      setPage(1);
                    }}
                  >
                    All
                  </button>
                  {blogCategories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={chip(category === c)}
                      aria-pressed={category === c}
                      onClick={() => {
                        setCategory(category === c ? "" : c);
                        setPage(1);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-ink-soft mb-2 text-sm font-semibold" id="tag-label">
                  Tags
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="tag-label">
                  {allTags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={cn(chip(tag === t), "px-3 py-1 text-xs")}
                      aria-pressed={tag === t}
                      onClick={() => {
                        setTag(tag === t ? "" : t);
                        setPage(1);
                      }}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-ink-soft mt-8 text-sm" aria-live="polite">
              {results.length} {results.length === 1 ? "article" : "articles"}
              {query && <> matching “{query}”</>}
            </p>

            {visible.length > 0 ? (
              <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            ) : (
              <div className="mt-6">
                <EmptyState title="No articles found">
                  Try a different search term or clear the filters.
                </EmptyState>
              </div>
            )}

            <Pagination
              page={current}
              totalPages={totalPages}
              onChange={(p) => {
                setPage(p);
                document.getElementById("main")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        )}
      </section>
      <CtaBand />
    </>
  );
}
