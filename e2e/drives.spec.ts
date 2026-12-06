import { expect, test, type Page } from "@playwright/test";
import { fakeSupabase } from "./fake-supabase";

const day = 86_400_000;
const inDays = (days: number) => new Date(Date.now() + days * day).toISOString();

const drive = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Sunday plantation at Tilyar Lake",
  activity: "plantation",
  starts_at: inDays(7),
  ends_at: inDays(7.1),
  place: "Tilyar Lake",
  address: "Delhi Road, Rohtak",
  maps_url: null,
  meeting_point: "Main gate",
  what_to_bring: "Water bottle and a cap",
  description: null,
  capacity: 10,
  status: "published",
  attended_count: null,
  saplings_planted: null,
  result_summary: null,
  created_by: null,
  created_at: inDays(-3),
  updated_at: inDays(-3),
};

const pastDrive = {
  ...drive,
  id: "22222222-2222-4222-8222-222222222222",
  title: "Monsoon plantation",
  starts_at: inDays(-30),
  ends_at: inDays(-29.9),
  status: "completed",
  attended_count: 48,
  saplings_planted: 1200,
  result_summary: "Every sapling has a volunteer to water it.",
};

/** Dismiss the cookie banner first, as a visitor would (on small screens it covers the page). */
async function acceptCookies(page: Page) {
  await page
    .getByRole("region", { name: "Cookie consent" })
    .getByRole("button", { name: "Accept" })
    .click();
}

test("visitor registers for a drive without an account", async ({ page }) => {
  const calls = await fakeSupabase(page, {
    upcoming: [drive],
    past: [pastDrive],
    taken: [{ drive_id: drive.id, taken: 3 }],
  });
  await page.goto("/events");
  await acceptCookies(page);

  const card = page.getByRole("article", { name: drive.title });
  await expect(card).toBeVisible();
  await expect(card.getByText("7 spots left")).toBeVisible();
  await expect(card.getByText("Main gate")).toBeVisible();

  const past = page.getByRole("region", { name: "Past drives" });
  await expect(past.getByText("Monsoon plantation")).toBeVisible();
  await expect(past.getByText("1,200")).toBeVisible();

  await card.getByRole("button", { name: "Register" }).click();
  const dialog = page.getByRole("dialog", { name: drive.title });
  await expect(dialog).toBeVisible();

  // Validation first.
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByText("Please enter your name")).toBeVisible();

  await dialog.getByLabel(/your name/i).fill("Test Volunteer");
  await dialog.getByLabel(/mobile number/i).fill("+91 98765 43210");
  await dialog.getByLabel(/how many people/i).selectOption("2");
  await dialog.getByRole("button", { name: "Register" }).click();

  await expect(dialog.getByRole("heading", { name: "You're registered!" })).toBeFocused();
  await expect(
    dialog.getByRole("link", { name: /join the sahas whatsapp community/i }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: /sign in next time to keep track of your drives/i }),
  ).toHaveAttribute("href", "/account");

  const rpc = calls.find((c) => c.path === "/rpc/register_for_drive");
  expect(rpc?.body).toEqual({
    p_drive_id: drive.id,
    p_name: "Test Volunteer",
    p_phone: "9876543210",
    p_area: "",
    p_party_size: 2,
  });

  // Back on the page, the card remembers the registration and the new spot count.
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(card.getByRole("button", { name: /you're registered/i })).toBeFocused();
  await expect(card.getByText("5 spots left")).toBeVisible();
});

test("registration errors from the database are explained", async ({ page }) => {
  await fakeSupabase(page, {
    upcoming: [drive],
    register: {
      status: 400,
      json: { code: "P0001", message: "drive_full", details: null, hint: null },
    },
  });
  await page.goto("/events");
  await acceptCookies(page);

  await page
    .getByRole("article", { name: drive.title })
    .getByRole("button", { name: "Register" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/your name/i).fill("Test Volunteer");
  await dialog.getByLabel(/mobile number/i).fill("9876543210");
  await dialog.getByRole("button", { name: "Register" }).click();

  await expect(dialog.getByRole("alert")).toHaveText(
    "Sorry, this drive is full. Please pick another one.",
  );
});

test("cancelled drives can't be registered for", async ({ page }) => {
  await fakeSupabase(page, { upcoming: [{ ...drive, status: "cancelled" }] });
  await page.goto("/events");

  const card = page.getByRole("article", { name: drive.title });
  await expect(card.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(card.getByRole("button", { name: "Register" })).toHaveCount(0);
});

test("an empty schedule points to the WhatsApp Community", async ({ page }) => {
  await fakeSupabase(page);
  await page.goto("/events");
  await expect(page.getByText("No drives scheduled yet")).toBeVisible();
  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: /join the sahas whatsapp community/i })
      .first(),
  ).toBeVisible();
});

test("the old template event pages no longer exist", async ({ page }) => {
  // In production public/_redirects sends /events/* to /events; the preview server shows a 404.
  await page.goto("/events/run-for-shiksha-2026");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/drifted away/i);
});
