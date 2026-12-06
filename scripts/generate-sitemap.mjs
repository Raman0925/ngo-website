/**
 * Post-build step:
 *  1. Scans build/client for prerendered index.html files and writes sitemap.xml.
 *  2. On non-production builds (staging), blocks search engines via robots.txt and _headers.
 *  3. Copies build/client/404/index.html → build/client/404.html for static hosts.
 */
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = "build/client";
const SITE_URL = (process.env.VITE_SITE_URL || "https://sahaswelfaresociety.in").replace(/\/$/, "");
// Same rule as src/lib/env.ts: a build without VITE_SITE_ENV counts as production.
const SITE_ENV = process.env.VITE_SITE_ENV || "production";
const EXCLUDE = new Set(["/thank-you", "/donate/thank-you", "/404", "/account", "/admin"]);

if (!existsSync(ROOT)) {
  console.error(`[sitemap] ${ROOT} not found — run the build first.`);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "assets") continue;
      walk(full, out);
    } else if (name === "index.html") {
      out.push(full);
    }
  }
  return out;
}

const paths = walk(ROOT)
  .map((file) => {
    const rel = relative(ROOT, file).split(sep).slice(0, -1).join("/");
    return rel ? `/${rel}` : "/";
  })
  .filter((p) => !EXCLUDE.has(p))
  .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

const today = new Date().toISOString().slice(0, 10);
const priority = (p) => (p === "/" ? "1.0" : p === "/donate" ? "0.9" : p.split("/").length > 2 ? "0.6" : "0.8");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) => `  <url>
    <loc>${SITE_URL}${p === "/" ? "/" : p}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority(p)}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(join(ROOT, "sitemap.xml"), xml);
console.log(`[sitemap] wrote ${paths.length} URLs to ${ROOT}/sitemap.xml`);

// Keep staging (and any other non-production build) out of search engines.
if (SITE_ENV !== "production") {
  writeFileSync(join(ROOT, "robots.txt"), "User-agent: *\nDisallow: /\n");
  appendFileSync(join(ROOT, "_headers"), "\n/*\n  X-Robots-Tag: noindex, nofollow\n");
  console.log(`[sitemap] ${SITE_ENV} build: robots.txt blocks all crawlers, X-Robots-Tag: noindex`);
}

const notFound = join(ROOT, "404", "index.html");
if (existsSync(notFound)) {
  copyFileSync(notFound, join(ROOT, "404.html"));
  console.log("[sitemap] copied 404/index.html → 404.html");
}
