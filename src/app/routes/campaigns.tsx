import type { Route } from "./+types/campaigns";
import { PageHeader } from "~/components/layout/page-header";
import { CampaignCard } from "~/components/sections/cards";
import { EmptyState } from "~/components/shared/misc";
import { campaigns } from "~/content/campaigns";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Campaigns", path: "/campaigns" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Campaigns & Appeals – Donate to an Urgent Cause",
    description:
      "Time-bound appeals from Sahas Welfare Society for health camps, plantation and community drives.",
    path: "/campaigns",
    image: "fieldHose",
    noindex: campaigns.length === 0,
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function CampaignsPage() {
  return (
    <>
      <PageHeader
        title="Campaigns you can back today"
        eyebrow="Appeals"
        intro="Time-bound goals with clear targets. Every campaign page shows exactly how much has been raised."
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          {campaigns.length === 0 ? (
            <EmptyState title="No open appeals right now">
              You can still give to our ongoing work from the donate page.
            </EmptyState>
          ) : (
            <>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {campaigns.map((c) => (
                  <li key={c.slug}>
                    <CampaignCard campaign={c} />
                  </li>
                ))}
              </ul>
              <p className="text-ink-soft mt-8 text-sm">
                Progress figures are updated weekly by our finance team.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
