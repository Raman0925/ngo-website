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
- Bank account and UPI ID (shown on the Donate page)
- Social media links
- `whatsapp` — the number all forms send to, digits only with country code (currently `919896227190`)

Also replace the placeholder PDFs in `public/reports/` and `public/documents/` with the real files (keep the same file names, or update the names in `src/content/misc.ts` → `reports`).

---

## Where things live

| I want to change… | File |
|---|---|
| Name, tagline, mission, contact, bank details, menus | `site.ts` |
| Programs (Shiksha, Swasthya, Sakhi…) | `programs.ts` |
| Beneficiary stories | `stories.ts` |
| Campaigns and their progress bars | `campaigns.ts` |
| Team, trustees and advisors | `team.ts` |
| Events, FAQs, jobs, partners, testimonials, press, gallery, reports, impact numbers | `misc.ts` |
| Blog articles | `blog/posts-giving.ts`, `blog/posts-programs.ts` |
| Photos | `images.ts` |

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

- `title` — clear and specific; include words people would search for (e.g. "volunteer in Hisar").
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

---

## How website forms reach you

There is no inbox on the website. When someone fills in the Contact, Volunteer, Partner or "Get updates" form, it opens **WhatsApp** (to 98962 27190) or **their email app** (to the contact email) with the message already typed. They press send, and it arrives on the Sahas WhatsApp or email like any normal message. Please reply within 2 working days.

## Need help?
Contact your website developer, or open an issue on the GitHub repository.
