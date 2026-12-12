import { Building2, Cake, Footprints, MessageCircle } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { formatMessage, whatsappUrl } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Fundraise for Sahas — Birthday, Run & Office Fundraisers",
    description:
      "Start a fundraiser for Sahas Welfare Society. Dedicate your birthday, a run or a workplace event to free health camps, plantation drives and cleaner, safer streets.",
    path: ROUTES.fundraise,
    image: "heartHands",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Get Involved", path: ROUTES.getInvolved },
        { name: "Fundraise", path: ROUTES.fundraise },
      ]),
    ],
  });
}

const ideas = [
  {
    Icon: Cake,
    title: "Birthday & celebrations",
    text: "Ask friends to give to Sahas instead of gifts. A ₹10,000 birthday fundraiser can buy free medicines and test strips for a health camp.",
  },
  {
    Icon: Footprints,
    title: "Run, cycle or challenge",
    text: "Take on a marathon, a cycling ride or a 30-day challenge and ask people to sponsor you per kilometre.",
  },
  {
    Icon: Building2,
    title: "At your workplace or school",
    text: "Organise a bake sale, a Diwali stall or a dress-down day. Many employers match employee donations.",
  },
];

const steps = [
  {
    title: "Tell us your idea",
    text: "Message us on WhatsApp with your idea and target. We'll help you pick a cause.",
  },
  {
    title: "Get your fundraising kit",
    text: "We send you a personal story, photos, a poster and the donation details to share.",
  },
  {
    title: "Share and collect",
    text: "Share on WhatsApp, Instagram and email. Supporters give directly to Sahas by UPI or bank.",
  },
  {
    title: "Celebrate your impact",
    text: "Every donor gets an 80G receipt, and you get an impact report showing what you made possible.",
  },
];

export default function Fundraise() {
  const msg = formatMessage("I want to start a fundraiser for Sahas", {
    "My idea": "____",
    "Target amount": "____",
    "Date / occasion": "____",
  });
  return (
    <>
      <PageHeader
        eyebrow="Fundraise"
        title="Turn your moment into someone's milestone"
        intro="Your birthday, your run, your office event — dedicate it to a health camp, a plantation drive or a safer road."
        image="heartHands"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Get Involved", path: ROUTES.getInvolved },
          { name: "Fundraise", path: ROUTES.fundraise },
        ]}
      >
        <Button asChild variant="whatsapp" size="lg">
          <a href={whatsappUrl(msg)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden /> Start on WhatsApp
          </a>
        </Button>
      </PageHeader>

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="Ideas" title="Fundraisers that work" />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {ideas.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <li className="border-line shadow-soft h-full rounded-2xl border bg-white p-6">
                  <Icon aria-hidden className="text-accent size-9" />
                  <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                  <p className="text-ink-soft mt-2">{text}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-brand-soft/60">
        <div className="container-page">
          <SectionHeading eyebrow="How it works" title="Four simple steps" align="center" />
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="text-center">
                <span className="bg-brand font-display mx-auto flex size-14 items-center justify-center rounded-full text-2xl font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="text-ink-soft mt-2">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappUrl(msg)} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden /> Message us on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to={ROUTES.campaigns}>See current campaigns</Link>
            </Button>
          </div>
          <p className="text-ink-soft mt-6 text-center text-sm">
            Prefer to call? {site.contact.phone} · {site.contact.hours}
          </p>
        </div>
      </section>
    </>
  );
}
