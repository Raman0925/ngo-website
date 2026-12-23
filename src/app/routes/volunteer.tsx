import { PageHeader } from "~/components/layout/page-header";
import { VolunteerSteps } from "~/features/volunteer/volunteer-steps";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: ROUTES.home },
  { name: "Get Involved", path: ROUTES.getInvolved },
  { name: "Volunteer", path: ROUTES.volunteer },
];

export function meta() {
  return seo({
    title: "Volunteer With Our NGO",
    description:
      "Volunteer with SAHAS Welfare Society: sign up in a minute, register for a plantation, clean-up or health camp drive, and join our WhatsApp Community.",
    path: ROUTES.volunteer,
    image: "fieldPlantingRow",
    jsonLd: [breadcrumbLd(crumbs)],
  });
}

export default function Volunteer() {
  return (
    <>
      <PageHeader
        eyebrow="Volunteer"
        title="Give a few hours. Change your city."
        intro="Three quick steps: sign up, pick a drive near you, and join our WhatsApp Community to hear about the next one."
        image="fieldPlantingRow"
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          <VolunteerSteps />
        </div>
      </section>
    </>
  );
}
