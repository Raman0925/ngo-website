import type { MetaDescriptor } from "react-router";
import { site } from "~/content/site";
import { getImage, imageUrl } from "~/content/images";

interface SeoInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export const absoluteUrl = (path: string): string => new URL(path, site.url).toString();

export const withBrandCaps = (text: string): string => text.replace(/\bSahas\b/g, "SAHAS");

function resolveOgImage(image?: string): string {
  if (!image) return absoluteUrl("/og/default.png");
  if (image.startsWith("http") || image.startsWith("/"))
    return image.startsWith("/") ? absoluteUrl(image) : image;
  const url = imageUrl(getImage(image), 1200, 630);
  return url.startsWith("/") ? absoluteUrl(url) : url;
}

export function seo({
  title,
  description,
  path,
  image,
  type = "website",
  noindex,
  jsonLd = [],
}: SeoInput): MetaDescriptor[] {
  const fullTitle = withBrandCaps(
    path === "/"
      ? `${site.name} | ${site.tagline} | NGO since ${site.founded}`
      : `${title} | ${site.name}`,
  );
  const fullDescription = withBrandCaps(description);
  const url = absoluteUrl(path);
  const og = resolveOgImage(image);
  const tags: MetaDescriptor[] = [
    { title: fullTitle },
    { name: "description", content: fullDescription },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: type },
    { property: "og:site_name", content: withBrandCaps(site.name) },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: fullDescription },
    { property: "og:url", content: url },
    { property: "og:image", content: og },
    { property: "og:locale", content: "en_IN" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: fullDescription },
    { name: "twitter:image", content: og },
  ];
  if (noindex) tags.push({ name: "robots", content: "noindex, follow" });
  for (const ld of jsonLd) tags.push({ "script:ld+json": ld });
  return tags;
}

export function organizationLd(): Record<string, unknown> {
  const a = site.contact.address;
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": `${site.url}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: site.url,
    logo: absoluteUrl("/brand/sahas-logo.png"),
    description: site.description,
    foundingDate: String(site.founded),
    nonprofitStatus: "NonprofitType",
    email: site.contact.email,
    telephone: site.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.postalCode,
      addressCountry: "IN",
    },
    areaServed: ["Haryana"],
    knowsAbout: site.causes,
    sameAs: Object.values(site.social).filter(Boolean),
  };
}

export function websiteLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    inLanguage: "en-IN",
    publisher: { "@id": `${site.url}/#organization` },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleLd(input: {
  title: string;
  description: string;
  path: string;
  image: string;
  date: string;
  author: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    image: [resolveOgImage(input.image)],
    datePublished: input.date,
    dateModified: input.date,
    author:
      input.author === site.name
        ? { "@type": "Organization", name: site.name, url: site.url }
        : { "@type": "Person", name: input.author },
    publisher: { "@id": `${site.url}/#organization` },
    mainEntityOfPage: absoluteUrl(input.path),
    inLanguage: "en-IN",
  };
}

export function faqLd(items: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
