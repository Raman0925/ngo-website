import { expect, test } from "@playwright/test";
import { getPrerenderPaths } from "../src/lib/prerender-paths";
import { fakeSupabase } from "./fake-supabase";

const paths = getPrerenderPaths().filter((p) => p !== "/404");

/** Ignore network failures for third-party resources (e.g. images offline in CI). */
const isIgnorable = (text: string) => /Failed to load resource|net::ERR_/i.test(text);

test.describe("every route renders", () => {
  for (const path of paths) {
    test(`renders ${path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error" && !isIgnorable(msg.text())) errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));
      // Pages like /events load data from Supabase; answer with empty lists, never the network.
      await fakeSupabase(page);

      const res = await page.goto(path);
      expect(res?.status(), `HTTP status for ${path}`).toBeLessThan(400);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toBeVisible();
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
});

test("unknown URL shows the 404 page", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/drifted away/i);
});

test("contact form validates, then sends via WhatsApp and lands on /thank-you", async ({
  page,
}) => {
  // Capture the WhatsApp URL instead of opening a real popup.
  await page.addInitScript(() => {
    (window as unknown as { __opened: string[] }).__opened = [];
    window.open = ((url?: string | URL) => {
      (window as unknown as { __opened: string[] }).__opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await page.goto("/contact");
  // Dismiss the cookie banner first, as a visitor would (on small screens it overlaps the form).
  await page
    .getByRole("region", { name: "Cookie consent" })
    .getByRole("button", { name: "Accept" })
    .click();

  const form = page.getByRole("form", { name: "Contact form" });
  await form.getByRole("button", { name: /send on whatsapp/i }).click();
  await expect(form.getByRole("alert").first()).toBeVisible();

  await form.getByLabel(/full name/i).fill("Test Visitor");
  await form.getByLabel(/mobile number/i).fill("9876543210");
  await form.getByLabel(/your message/i).fill("I would like to know more about volunteering.");
  await form.getByRole("button", { name: /send on whatsapp/i }).click();

  await expect(page).toHaveURL(/\/thank-you/);
  const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
  expect(opened[0]).toContain("https://wa.me/917404112023");
  expect(decodeURIComponent(opened[0] ?? "")).toContain("Test Visitor");
});

test("newspaper clippings open in the full-size reader", async ({ page }) => {
  await page.goto("/media");
  const news = page.locator("#in-the-news");
  await expect(news.getByRole("listitem").first()).toBeVisible();
  await news.getByRole("listitem").first().getByRole("button").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading")).toBeVisible();
  // The newest clipping has no Instagram post, so no link; the next one has.
  await expect(dialog.getByRole("link", { name: /view on instagram/i })).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("link", { name: /view on instagram/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("home page features the flagship project with its press report", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Oxygen Hub Biodiversity" });
  await expect(section.getByRole("heading", { name: "Oxygen Hub Biodiversity" })).toBeVisible();
  await expect(section.getByText("₹1.2 crore")).toBeVisible();
  await expect(section.getByRole("link", { name: /support the project/i })).toHaveAttribute(
    "href",
    "/donate?campaign=oxygen-hub-biodiversity",
  );
  await section.getByRole("button", { name: /read the report/i }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: /oxygen hub biodiversity/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("donate links pre-select their cause", async ({ page }) => {
  // Direct visit (prerendered page + query string)
  await page.goto("/donate?campaign=oxygen-hub-biodiversity");
  await expect(page.getByLabel("Direct my gift to")).toHaveValue("oxygen-hub-biodiversity");
  // In-app navigation from the home page
  await page.goto("/");
  await page.getByRole("link", { name: /support the project/i }).click();
  await expect(page).toHaveURL(/\/donate\?campaign=oxygen-hub-biodiversity$/);
  await expect(page.getByLabel("Direct my gift to")).toHaveValue("oxygen-hub-biodiversity");
});

test("gallery videos: embeddable reels play in place, others link to Instagram", async ({
  page,
}) => {
  await page.goto("/gallery#videos");
  const videos = page.locator("#videos");
  // Embeddable reels mount a cropped Instagram player inside the card (no popup).
  await expect(videos.locator('iframe[src*="instagram.com/p/"]').first()).toBeAttached();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Licensed-music reels open on Instagram in a new tab.
  const external = videos.getByRole("link", { name: /^watch on instagram/i }).first();
  await expect(external).toHaveAttribute("href", /instagram\.com\/reel\//);
  await expect(external).toHaveAttribute("target", "_blank");
});

test("project page shows status, milestones and updates", async ({ page }) => {
  await page.goto("/projects/oxygen-hub-biodiversity");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Oxygen Hub Biodiversity");
  await expect(page.getByText("2 of 5 milestones done")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Milestones" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "More than 200 saplings planted" })).toBeVisible();

  const report = page.getByRole("button", { name: /read the newspaper report/i });
  await report.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: /oxygen hub biodiversity/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(report).toBeFocused();

  const hero = page.locator("section").first();
  await expect(hero.getByRole("link", { name: /donate to this project/i })).toHaveAttribute(
    "href",
    "/donate?campaign=oxygen-hub-biodiversity",
  );
});

test("home page links to the project page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /follow the progress/i }).click();
  await expect(page).toHaveURL(/\/projects\/oxygen-hub-biodiversity$/);
});

test("donate page accepts any amount from ₹1", async ({ page }) => {
  await page.goto("/donate");
  const custom = page.getByLabel(/or enter another amount/i);
  await custom.fill("1");
  await expect(page.getByText(/minimum donation/i)).toHaveCount(0);
  await expect(page.getByText(/^₹1 /)).toBeVisible();
  await custom.fill("0");
  await expect(page.getByText("Minimum donation is ₹1.")).toBeVisible();
});
