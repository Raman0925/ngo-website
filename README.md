# Sahas Welfare Society — Website

Production website for **Sahas Welfare Society**, an NGO in Haryana. Built with React Router v7 (framework mode) + Vite + TypeScript + Tailwind CSS v4. Every page is **prerendered to static HTML** at build time, so search engines see full content without running JavaScript. There is no backend or database — all content lives in typed files in `src/content/`.

> ⚠️ Organisation details (registration numbers, bank details, team, stats, press) are **dummy placeholders**. Replace them before launch — see [CONTENT_GUIDE.md](./CONTENT_GUIDE.md).

## Quick start

```bash
npm install
cp .env.example .env      # optional: set VITE_SITE_URL, VITE_PLAUSIBLE_DOMAIN
npm run dev               # http://localhost:5173
```

Requires Node 20+ (CI uses Node 22).

## Scripts

| Command             | What it does                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                                                                     |
| `npm run build`     | Prerender every route to `build/client/**/index.html`, then write `sitemap.xml` and `404.html` |
| `npm run preview`   | Serve the production build at http://localhost:4173                                            |
| `npm run typecheck` | Generate route types and run `tsc` (strict)                                                    |
| `npm run lint`      | ESLint (typescript-eslint + jsx-a11y + react-hooks)                                            |
| `npm test`          | Vitest unit tests, including content validation                                                |
| `npm run test:e2e`  | Playwright smoke test of every route + contact form (run `npm run build` first)                |
| `npm run deploy`    | Build and deploy to Cloudflare with Wrangler                                                   |

## Project structure

```
src/
  app/root.tsx            HTML shell, header/footer, error boundary
  app/routes.ts           Route table (one file per page in app/routes/)
  components/ui/          Button, Accordion, Tabs, Dialog, form fields…
  components/layout/      Header (mega-menu), MobileNav, Footer, PageHeader/Breadcrumbs, cookie banner
  components/sections/    Cards, StatStrip, CtaBand, Testimonials, LogoWall, Timeline…
  components/shared/      Img, RichText, ShareButtons, Pagination…
  features/               forms/, blog/, drives/, account/, gallery/ — feature-specific logic
  content/                ✏️ ALL editable content
  lib/                    seo.ts (meta + JSON-LD), format.ts, ics.ts, contact-links.ts, routes.ts
public/                   favicon, OG image, robots.txt, _headers, reports/ and documents/ PDFs
scripts/generate-sitemap.mjs
tests/  e2e/
```

## How forms work (no backend)

Contact, volunteer, partner/CSR and "get updates" forms are validated with **react-hook-form + zod**. On submit the visitor chooses:

- **Send on WhatsApp** → opens `wa.me/917404112023` with the message pre-filled, or
- **Send by Email** → opens their email app with a pre-filled email to `welfaresocietysahas@gmail.com`.

The number and email live in `src/content/site.ts` (`contact.whatsapp`, `contact.email`). Message formatting is in `src/lib/contact-links.ts`. Each form has a hidden honeypot field to drop spam bots. To switch to a hosted form service later (Web3Forms/Formspree), change `useSendMessage` in `src/features/forms/send.tsx` to `fetch` POST to the endpoint.

**Donations:** `site.donationUrl` is empty, so the Donate page shows bank transfer / UPI details and a WhatsApp button. When a Razorpay/Stripe/Donorbox page is activated, paste its URL there.

## Adding content

All content is plain TypeScript. Types are in `src/types/index.ts`; `npm test` validates every collection (unique slugs, valid image keys, valid dates, etc.).

### Add a program

Add an object to `src/content/programs.ts`. `slug` becomes the URL `/programs/<slug>`. `image` and `gallery` use keys from `src/content/images.ts`.

### Add a story

Add to `src/content/stories.ts`. `program` must be an existing program slug. **Only publish with written consent** (from a parent/guardian for minors).

### Add an event

Add to `events` in `src/content/misc.ts`. Use ISO dates with the IST offset, e.g. `"2027-02-14T09:00:00+05:30"`. Events move from "Upcoming" to "Past" automatically. Optional `registerUrl` (Google Form/Luma); otherwise visitors RSVP on WhatsApp.

### Add a blog post

Add an object to `src/content/blog/posts-giving.ts` or `posts-programs.ts` (or a new file imported in `src/content/blog/index.ts`). The `body` supports a small markdown subset: blank-line paragraphs, `## Heading`, `### Subheading`, `- bullet` lists, `**bold**`, `*italic*`. Keep `description` 50–200 characters — it is the Google snippet. `author` must match a name in `team.ts`.

### Add a team member

Add to `src/content/team.ts` with a `group` of Founders, Leadership, Board of Trustees or Advisors. Initials avatars are used until real portraits are added.

### Campaign progress

Update `raised` and `donors` in `src/content/campaigns.ts`.

### Swap an image

Every image is in one registry: `src/content/images.ts`. Change the `src`, `alt` and `credit` of a key and every page using it updates. Current images are Unsplash placeholders served through Unsplash's CDN with automatic AVIF/WebP and responsive sizes. For your own photos, put them in `public/images/` and set `src: "/images/your-photo.jpg"` (keep originals ≤ 2400px wide).

## SEO

- Every route is prerendered to static HTML (`react-router.config.ts` → `src/lib/prerender-paths.ts`).
- Each page exports `meta` built with `seo()` in `src/lib/seo.ts`: unique title, description, canonical URL, Open Graph and Twitter cards.
- JSON-LD: `NGO` + `WebSite` on the home page, `Article` on posts, `Event` on events, `FAQPage` on the FAQ, `BreadcrumbList` on inner pages.
- `sitemap.xml` is generated after each build from the prerendered pages; `robots.txt` points to it.
- Set `VITE_SITE_URL` to the final domain before the production build so canonical URLs and the sitemap are correct.

## Staging and production

There are two sites, each deployed by CI (`.github/workflows/ci.yml`) after every check passes:

| Branch    | Site       | Address                                                                |
| --------- | ---------- | ---------------------------------------------------------------------- |
| `develop` | Staging    | https://sahas-welfare-society-staging.ramankumarkannaujiya.workers.dev |
| `main`    | Production | https://sahaswelfaresociety.in                                         |

1. Make every change on `develop` first and check it on the staging site.
2. To release, merge `develop` into `main` (open a pull request from `develop` to `main`).

Staging shows a "Staging site" bar and is kept out of search engines (`robots.txt`, `X-Robots-Tag`
and a robots meta tag).

**Staging-only content.** Content marked `stagingOnly: true` (in `src/content/projects.ts` and the
`stagingClippings` list in `src/content/press.ts`) appears on staging but is left out of production
builds entirely. To publish it, remove `stagingOnly` (move a clipping into `liveClippings`), merge to
`develop`, check staging, then release to `main`. The rule lives in `src/lib/env.ts` and
`vite.config.ts`; a build with no `VITE_SITE_ENV` counts as production, so nothing leaks by accident.

## Deploying to Cloudflare

The site deploys as static assets on Cloudflare Workers (`wrangler.jsonc`). CI normally does this;
to deploy by hand:

```bash
npx wrangler login                                          # once
VITE_SITE_ENV=staging npm run build && npx wrangler deploy --env staging   # staging
npm run deploy                                              # production
```

- `public/_headers` sets security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) and long-term caching for `/assets/*`.
- Unknown URLs serve `404.html` (`not_found_handling: "404-page"`).
- The production domains (sahaswelfaresociety.in and www) are attached in the Cloudflare dashboard (Workers → sahas-welfare-society → Domains).

The same `build/client` folder also works on Netlify, Vercel or Cloudflare Pages.

## Quality

- TypeScript strict with `noUncheckedIndexedAccess`; no `any`.
- Accessibility: skip link, landmarks, one `<h1>` per page, visible focus, keyboard-operable menus, carousel and lightbox, labelled form errors (`aria-describedby`), reduced-motion support.
- Husky + lint-staged run ESLint and Prettier on commit.
- GitHub Actions (`.github/workflows/ci.yml`): typecheck → lint → unit tests → build → Playwright smoke tests.
