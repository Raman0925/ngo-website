import {
  AtSign,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { Link } from "react-router";
import { UpdatesSignup } from "~/features/forms/updates-signup";
import { footerLinks, site } from "~/content/site";
import { Logo } from "./logo";

const socials = [
  { label: "Instagram", href: site.social.instagram, Icon: Instagram },
  { label: "Facebook", href: site.social.facebook, Icon: Facebook },
  { label: "LinkedIn", href: site.social.linkedin, Icon: Linkedin },
  { label: "X (Twitter)", href: site.social.x, Icon: Twitter },
  { label: "YouTube", href: site.social.youtube, Icon: Youtube },
  { label: "Threads", href: site.social.threads, Icon: AtSign },
].filter((s) => s.href);

export function Footer() {
  const a = site.contact.address;
  const r = site.registration;
  const regLine = [
    r.type,
    r.regNo && `Reg. No. ${r.regNo}`,
    r.darpan && `NGO Darpan ${r.darpan}`,
    r.twelveA && `12A ${r.twelveA}`,
    r.eightyG && `80G ${r.eightyG}`,
    r.csr1 && `CSR-1 ${r.csr1}`,
    r.fcra && `FCRA ${r.fcra}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <footer className="bg-brand-dark text-white/85">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="space-y-6">
          <Logo light />
          <p className="max-w-sm leading-relaxed">{site.description}</p>
          <address className="space-y-2.5 text-sm not-italic">
            <p className="flex gap-2.5">
              <MapPin aria-hidden className="text-gold mt-0.5 size-4 shrink-0" />
              {a.street}, {a.city}, {a.state} {a.postalCode}
            </p>
            <p className="flex gap-2.5">
              <Phone aria-hidden className="text-gold mt-0.5 size-4 shrink-0" />
              <a href={site.contact.phoneHref} className="hover:text-white hover:underline">
                {site.contact.phone}
              </a>
            </p>
            <p className="flex gap-2.5">
              <Mail aria-hidden className="text-gold mt-0.5 size-4 shrink-0" />
              <a href={`mailto:${site.contact.email}`} className="hover:text-white hover:underline">
                {site.contact.email}
              </a>
            </p>
          </address>
          <ul className="flex gap-2" aria-label="Social media">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                  className="hover:text-brand inline-flex size-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white"
                >
                  <Icon aria-hidden className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {footerLinks.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="mb-4 font-sans text-sm font-bold tracking-widest text-white uppercase">
                {col.title}
              </h2>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link to={l.href} className="hover:text-white hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="sm:col-span-3">
            <h2 className="mb-2 font-sans text-sm font-bold tracking-widest text-white uppercase">
              Get updates on WhatsApp
            </h2>
            <p className="mb-4 text-sm">
              Monthly stories and impact updates. No spam, unsubscribe anytime.
            </p>
            <UpdatesSignup tone="dark" />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page space-y-2 py-6 text-xs leading-relaxed text-white/70">
          {regLine && <p>{regLine}.</p>}
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved. Donations are eligible
            for tax deduction under Section 80G of the Income Tax Act (old tax regime).
          </p>
        </div>
      </div>
    </footer>
  );
}
