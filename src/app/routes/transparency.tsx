import { BadgeCheck, Download, FileText, ShieldCheck } from "lucide-react";
import type { Route } from "./+types/transparency";
import { PageHeader } from "~/components/layout/page-header";
import { FundChart } from "~/components/sections/fund-chart";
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
    title: "Transparency & Financials – Annual Reports, 80G, 12A, CSR-1",
    description:
      "Download Sahas Welfare Society's annual reports, audited financial statements, 12A, 80G, CSR-1 and NGO Darpan certificates, and governance policies. See exactly how funds are used.",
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
    ["80G approval", r.eightyG],
    ["CSR-1 registration", r.csr1],
    ["FCRA", r.fcra],
  ];

  return (
    <>
      <PageHeader
        title="Every rupee, accounted for"
        eyebrow="Transparency"
        intro="We believe donors deserve to see exactly how their money is used. Our audited accounts, reports, certificates and policies are all here."
        crumbs={crumbs}
      />

      <section className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Fund utilisation"
              title="86% goes straight to programs"
              intro="We keep administration and fundraising costs low so that most of every donation reaches the communities we serve."
            />
          </div>
          <div className="rounded-3xl bg-white p-8 shadow-soft">
            <FundChart />
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading eyebrow="Registration" title="Legal & tax registrations" />
          <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">Registration numbers of {site.name}</caption>
              <tbody>
                {registrations.map(([k, v]) => (
                  <tr key={k} className="border-b border-line last:border-0 odd:bg-bg">
                    <th scope="row" className="w-1/3 p-4 font-semibold">
                      {k}
                    </th>
                    <td className="p-4 text-ink-soft">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {kinds.map((kind) => {
        const items = reports.filter((rep) => rep.kind === kind);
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
                      className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand"
                    >
                      {kind === "Certificate" ? (
                        <BadgeCheck aria-hidden className="size-8 shrink-0 text-brand" />
                      ) : kind === "Policy" ? (
                        <ShieldCheck aria-hidden className="size-8 shrink-0 text-brand" />
                      ) : (
                        <FileText aria-hidden className="size-8 shrink-0 text-brand" />
                      )}
                      <span className="flex-1">
                        <span className="block font-semibold">{rep.title}</span>
                        <span className="block text-sm text-ink-soft">PDF{rep.year !== "—" ? ` · ${rep.year}` : ""}</span>
                      </span>
                      <Download aria-hidden className="size-5 text-accent transition group-hover:translate-y-0.5" />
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
            ["Independent board", "Our board of trustees meets quarterly. No trustee receives any remuneration."],
            ["Annual statutory audit", "Our accounts are audited every year by an independent chartered accountant firm."],
            ["Zero tolerance", "We have a whistleblower policy — report concerns confidentially to our board chairperson."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-6 shadow-soft">
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-2 text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
