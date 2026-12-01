# Content Guide — for Sahas staff

This guide explains how to update the website without being a developer. Everything you need to change lives in the **`src/content/`** folder. You can edit files directly on GitHub (open the file → click the ✏️ pencil → make changes → "Commit changes"). The site rebuilds when a developer deploys.

**Golden rules**

1. Only change the text **inside quotes** `"like this"`. Keep commas, brackets and quotes exactly as they are.
2. If your text contains a double quote `"`, use a single quote `'` instead.
3. Copy an existing entry and edit the copy — that's the easiest way to add something new.
4. Ask a developer to run `npm test` after big changes; it catches typos such as a missing image or duplicate web address.

---

## ⚠️ Before launch: replace the dummy details

Open **`src/content/site.ts`** and replace everything marked dummy:

- Registration numbers (society reg. no., NGO Darpan, PAN, 12A, 80G, CSR-1)
- Address, email, phone, office hours
- Bank account and UPI ID (shown on the Donate page). The UPI ID is live; `upiPayeeName` must be the
  name registered on it. If you change the UPI ID, also regenerate the QR code in
  `src/features/donate/upi-qr.svg` (it encodes `upi://pay` + `pa=<UPI ID>`).
- Social media links
- `whatsapp` — the number all forms send to, digits only with country code (currently `917404112023`)

Also replace the placeholder PDFs in `public/reports/` and `public/documents/` with the real files (keep the same file names, or update the names in `src/content/misc.ts` → `reports`).

---

## Where things live

| I want to change…                                                                   | File                                             |
| ----------------------------------------------------------------------------------- | ------------------------------------------------ |
| Name, tagline, mission, contact, bank details, menus                                | `site.ts`                                        |
| Programs (Shiksha, Swasthya, Sakhi…)                                                | `programs.ts`                                    |
| Beneficiary stories                                                                 | `stories.ts`                                     |
| Campaigns and their progress bars                                                   | `campaigns.ts`                                   |
| Team, trustees and advisors                                                         | `team.ts`                                        |
| Events, FAQs, jobs, partners, testimonials, press, gallery, reports, impact numbers | `misc.ts`                                        |
| Blog articles                                                                       | `blog/posts-giving.ts`, `blog/posts-programs.ts` |
| Photos                                                                              | `images.ts`                                      |

---

## Common tasks

### Update a campaign's progress

In `campaigns.ts`, change `raised` (amount in rupees, no commas, e.g. `1250000`) and `donors`.

### Add an event

In `misc.ts`, find `export const events`, copy an existing event block and edit it:

- `slug` — the web address, lowercase with hyphens, e.g. `"diwali-mela-2027"` → `/events/diwali-mela-2027`. Must be unique.
- `start` / `end` — date and time like `"2027-10-25T10:00:00+05:30"` (year-month-dayThour:minute, then `+05:30` for India time).
- `registerUrl` — a Google Form link, or delete the line to let people RSVP on WhatsApp.

Events automatically move to "Past" after they end.

### Add a blog article

In `blog/posts-programs.ts` (or `posts-giving.ts`), copy an article and edit:

- `title` — clear and specific; include words people would search for (e.g. "volunteer with an NGO").
- `description` — 1–2 sentences, 50–200 characters. This is what Google shows under the title.
- `category` — one of: Education, Health, Women Empowerment, Environment, Giving, Volunteering.
- `author` — must exactly match a name in `team.ts`.
- `date` — `"2027-01-15"`.
- `body` — the article text between the backticks `` ` ``. Formatting:
  - Leave an empty line between paragraphs.
  - `## Heading` for a section heading, `### Smaller heading` for a sub-heading.
  - Start lines with `- ` for bullet points.
  - `**bold**` and `*italic*`.

### Add a story

In `stories.ts`, copy a story. **You must have written consent** from the person (from a parent or guardian for children). Change names where needed and say "(name changed)". Never show a child's face without consent.

### Add a team member

In `team.ts`, copy an entry. `group` must be one of: `"Founders"`, `"Leadership"`, `"Board of Trustees"`, `"Advisors"`.

### Add a job

In `misc.ts`, find `export const jobs` and copy an entry.

### Change a photo

1. Upload your photo to `public/images/` (JPG, under 2400 px wide).
2. In `images.ts`, find the photo's name (e.g. `hero`) and change it to:
   `hero: { src: "/images/my-photo.jpg", alt: "Describe what is in the photo", credit: "Sahas", license: "Own photography", sourceUrl: "", width: 2400, height: 1600 },`
   (or ask a developer — it takes two minutes).
3. **Alt text** describes the photo for blind visitors and Google. Be specific: "Girls reading together at a Shiksha Kendra in Adampur", not "image".

### Add a newspaper clipping

1. Save the clipping as a JPG/PNG, cropped to the newspaper cutting (no phone borders).
2. Make two WebP copies at [squoosh.app](https://squoosh.app) (quality ~78): one **600 px** wide and one **1200 px** wide
   (or the original width, if smaller). Name them `<slug>-<width>.webp`, e.g.
   `punjab-kesari-2026-11-20-blood-donation-camp-600.webp` and `...-1200.webp`.
3. Put both files in `public/media/press/`.
4. In `src/content/press.ts`, copy an entry **to the top of the list** (newest first) and update:
   `slug`, `outlet`, `edition`, `date` (YYYY-MM-DD), `headline` (Hindi, as printed), `title` (English),
   `summary` (1–2 sentences), `topic`, the `[width, height]` of each file, and `sourceUrl` (the Instagram post).
5. Run `npm test` — it fails if an image file is missing or the list is out of date order.

### Update the flagship project (home page)

The "Flagship project" block on the home page reads from `src/content/projects.ts`.
Change `status` as work moves on (e.g. "Phase 1 complete"), and keep the numbers in line with
the published plan. `clipping` must be the slug of a clipping in `press.ts`. The project also
appears in the Donate page's "Direct my gift to" list (link: `/donate?campaign=<slug>`).
`sourceUrl` on a clipping is optional — leave it out if the clipping wasn't posted on Instagram.

### Add a video (Instagram reel)

1. Copy the reel's shortcode from its link: `instagram.com/reel/`**`Dc8Wyy3OjPD`**`/`.
2. Save the reel's cover image as `public/media/reels/<shortcode>.webp` (480 px wide, portrait).
3. In `src/content/videos.ts`, add `{ id: "<shortcode>", title: "...", topic: "..." }` at the **top** of `workVideos`.
4. **Can it play on the website?** Open `https://www.instagram.com/p/<shortcode>/embed/` in a browser.
   If the video plays there, add `embeddable: true` — it will play inside its card on our site.
   Reels that use film songs / licensed music are blocked by Instagram outside its app; those cards open Instagram instead.
5. **To make any reel play on the site:** upload the same video to the Sahas YouTube channel (as a Short; "Unlisted" is fine)
   and add `youtubeId: "<id from youtube.com/shorts/<id>>"`. YouTube copies always play inline.
6. Add `featured: true` to show it on the home page (keep 4, and pick ones that play on the site).

### Logo files

The official logo lives in `public/brand/` (`sahas-logo.*` = full logo, `sahas-mark.*` = tree only, transparent background).
Favicons and app icons are in `public/favicon/`. Replace these files (same names and sizes) to update the logo everywhere.

---

## How website forms reach you

There is no inbox on the website. When someone fills in the Contact, Volunteer, Partner or "Get updates" form, it opens **WhatsApp** (to 74041 12023) or **their email app** (to the contact email) with the message already typed. They press send, and it arrives on the Sahas WhatsApp or email like any normal message. Please reply within 2 working days.

## Need help?

Contact your website developer, or open an issue on the GitHub repository.
