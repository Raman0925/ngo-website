import type { Route } from "./+types/campaigns";
import { PageHeader } from "~/components/layout/page-header";
import { CampaignCard } from "~/components/sections/cards";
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
      "Back an urgent appeal from Sahas Welfare Society: winter relief kits, bicycles for girls to reach secondary school, and one lakh native trees. 80G tax benefit available.",
    path: "/campaigns",
    image: "volunteersPacking",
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
        </div>
      </section>
    </>
  );
}
