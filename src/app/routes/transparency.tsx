import { BadgeCheck, Download, FileText, ShieldCheck } from "lucide-react";
import type { Route } from "./+types/transparency";
import { PageHeader } from "~/components/layout/page-header";
import { SectionHeading } from "~/components/shared/misc";
import { reports } from "~/content/misc";
import { site } from "~/content/site";
import { breadcrumbLd, seo } from "~/lib/seo";
import type { Report } from "~/types";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Transparency", path: "/transparency" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Transparency – Registration & Governance",
    description:
      "Check Sahas Welfare Society's registration number, government certificate and PAN, and ask for our accounts and documents.",
    path: "/transparency",
    jsonLd: [breadcrumbLd(crumbs)],
  });

const kinds: Report["kind"][] = ["Annual Report", "Audited Financials", "Certificate", "Policy"];
const kindTitle: Record<Report["kind"], string> = {
  "Annual Report": "Annual reports",
  "Audited Financials": "Audited financial statements",
  Certificate: "Registration certificates",
  Policy: "Governance policies",
};

export default function TransparencyPage() {
  const r = site.registration;
  const registrations: [string, string][] = [
    ["Legal status", r.type],
    ["Registration number", r.regNo],
    ["NGO Darpan ID", r.darpan],
    ["PAN", r.pan],
    ["12A registration", r.twelveA],
    ["80G / Section 133 approval", r.eightyG],
    ["CSR-1 registration", r.csr1],
    ["FCRA", r.fcra],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <PageHeader
        title="Check who we are"
        eyebrow="Transparency"
        intro="Donors and partners should be able to verify us before they give. Here are our registration details, and how to ask for anything else."
        crumbs={crumbs}
      />

      {registrations.length > 0 && (
        <section className="section bg-white">
          <div className="container-page">
            <SectionHeading eyebrow="Registration" title="Legal & tax registrations" />
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
              <div className="border-line overflow-x-auto rounded-2xl border">
                <table className="w-full text-left text-sm sm:text-base">
                  <caption className="sr-only">Registration numbers of {site.name}</caption>
                  <tbody>
                    {registrations.map(([k, v]) => (
                      <tr key={k} className="border-line odd:bg-bg border-b last:border-0">
                        <th scope="row" className="w-1/3 p-4 font-semibold">
                          {k}
                        </th>
                        <td className="text-ink-soft p-4">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {r.certificateImage && (
                <figure className="mx-auto w-full max-w-md">
                  <a
                    href={r.certificateFile}
                    target="_blank"
                    rel="noopener"
                    className="border-line shadow-soft hover:border-brand block overflow-hidden rounded-2xl border bg-white transition"
                  >
                    <img
                      src={r.certificateImage}
                      alt={`Certificate of Registration of ${site.name}, Reg. No. ${r.regNo}, issued by the District Registrar, Rohtak, Haryana`}
                      width={1200}
                      height={1697}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full"
                    />
                  </a>
                  <figcaption className="text-ink-soft mt-3 text-center text-sm">
                    Certificate of Registration, District Registrar, Rohtak.{" "}
                    {r.verifyUrl && (
                      <a
                        href={r.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand font-semibold underline"
                      >
                        Verify on the Haryana government site
                      </a>
                    )}
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </section>
      )}

      {kinds.map((kind) => {
        const items = reports.filter((rep) => rep.kind === kind);
        if (items.length === 0) return null;
        return (
          <section key={kind} className="section py-12!">
            <div className="container-page">
              <h2 className="text-(length:--text-h3) font-semibold">{kindTitle[kind]}</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((rep) => (
                  <li key={rep.file}>
                    <a
                      href={rep.file}
                      download
                      className="group border-line shadow-soft hover:border-brand flex items-center gap-4 rounded-2xl border bg-white p-5 transition hover:-translate-y-0.5"
                    >
                      {kind === "Certificate" ? (
                        <BadgeCheck aria-hidden className="text-brand size-8 shrink-0" />
                      ) : kind === "Policy" ? (
                        <ShieldCheck aria-hidden className="text-brand size-8 shrink-0" />
                      ) : (
                        <FileText aria-hidden className="text-brand size-8 shrink-0" />
                      )}
                      <span className="flex-1">
                        <span className="block font-semibold">{rep.title}</span>
                        <span className="text-ink-soft block text-sm">
                          PDF{rep.year !== "—" ? ` · ${rep.year}` : ""}
                        </span>
                      </span>
                      <Download
                        aria-hidden
                        className="text-accent size-5 transition group-hover:translate-y-0.5"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section className="section bg-brand-soft/60">
        <div className="container-page grid gap-8 md:grid-cols-3">
          {[
            [
              "Who runs Sahas",
              "Sahas is a society run by a governing body. You can see its office-bearers on our team page.",
            ],
            [
              "Paid to the society",
              "Donations go to the UPI ID and bank account shown on our donate page, both in the name of Sahas Welfare Society. Please don't pay any other account.",
            ],
            [
              "Ask for documents",
              `For our accounts, reports or policies, write to ${site.contact.email}. We reply within 2 working days.`,
            ],
          ].map(([t, d]) => (
            <div key={t} className="shadow-soft rounded-2xl bg-white p-6">
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="text-ink-soft mt-2">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
