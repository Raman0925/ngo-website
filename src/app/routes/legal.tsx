import type { Route } from "./+types/legal";
import { NotFoundView } from "~/components/layout/not-found-view";
import { PageHeader } from "~/components/layout/page-header";
import { RichText } from "~/components/shared/rich-text";
import { getLegalPage } from "~/content/legal";
import { formatDate } from "~/lib/format";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta({ params }: Route.MetaArgs) {
  const page = getLegalPage(params.legal);
  if (!page) {
    return seo({
      title: "Page not found",
      description: "This page does not exist.",
      path: `/${params.legal}`,
      noindex: true,
    });
  }
  const path = `/${page.slug}`;
  return seo({
    title: page.title,
    description: page.description,
    path,
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: page.title, path },
      ]),
    ],
  });
}

export default function Legal({ params }: Route.ComponentProps) {
  const page = getLegalPage(params.legal);
  if (!page) return <NotFoundView />;
  return (
    <>
      <PageHeader
        title={page.title}
        intro={page.description}
        crumbs={[
          { name: "Home", path: "/" },
          { name: page.title, path: `/${page.slug}` },
        ]}
      />
      <div className="container-page section">
        <p className="text-ink-soft text-sm">
          Last updated: <time dateTime={page.updated}>{formatDate(page.updated)}</time>
        </p>
        <article className="prose-page mt-4">
          <RichText source={page.body} />
        </article>
      </div>
    </>
  );
}
