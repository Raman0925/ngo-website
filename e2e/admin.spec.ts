import { expect, test, type Page, type Route } from "@playwright/test";

/**
 * /admin against a fake Supabase. The CI build uses VITE_SUPABASE_URL=https://example.supabase.co,
 * so every request to that host is answered here and the real project is never touched.
 */
const SUPABASE_URL = "https://example.supabase.co";
/** supabase-js keeps the session in localStorage under sb-<project ref>-auth-token. */
const STORAGE_KEY = "sb-example-auth-token";

const USER = { id: "11111111-1111-1111-1111-111111111111", email: "asha@example.org" };

const DRIVE = {
  id: "d1",
  title: "Tree plantation at Sector 10 park",
  activity: "plantation",
  // Far in the future so it always shows under "Upcoming".
  starts_at: "2099-12-14T01:30:00+00:00",
  ends_at: "2099-12-14T03:30:00+00:00",
  place: "Sector 10 park",
  address: null,
  maps_url: null,
  meeting_point: null,
  what_to_bring: null,
  description: null,
  capacity: 50,
  status: "published",
  attended_count: null,
  saplings_planted: null,
  result_summary: null,
  created_by: null,
  created_at: "2099-12-01T10:00:00+00:00",
  updated_at: "2099-12-01T10:00:00+00:00",
};

const REGISTRATION = {
  id: "r1",
  drive_id: "d1",
  user_id: null,
  name: "Ravi Kumar",
  phone: "9123456789",
  area: "Sector 7",
  party_size: 2,
  attended: null,
  created_at: "2099-12-05T10:15:00+00:00",
};

interface FakeOptions {
  /** Staff role of the signed-in user, or null for a volunteer. */
  role: "admin" | "coordinator" | null;
  /** Bodies of PATCH requests to /registrations, for assertions. */
  patches?: unknown[];
}

/** Answer auth and REST calls the way Supabase would. */
async function fakeSupabase(page: Page, { role, patches = [] }: FakeOptions) {
  await page.route(`${SUPABASE_URL}/auth/v1/**`, (route) =>
    route.fulfill({ status: 400, json: { error: "unexpected auth call in test" } }),
  );
  await page.route(`${SUPABASE_URL}/rest/v1/**`, async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/rest/v1/", "");
    if (path === "staff") return route.fulfill({ json: role ? [{ role }] : [] });
    if (path === "drives") return route.fulfill({ json: [DRIVE] });
    if (path === "rpc/drive_spots_taken")
      return route.fulfill({ json: [{ drive_id: "d1", taken: 2 }] });
    if (path === "registrations" && request.method() === "GET") {
      return route.fulfill({ json: [REGISTRATION] });
    }
    if (path === "registrations" && request.method() === "PATCH") {
      patches.push(request.postDataJSON());
      return route.fulfill({ status: 204, headers: { "content-range": "0-0/1" }, body: "" });
    }
    return route.fulfill({ status: 404, json: { message: `No stub for ${path}` } });
  });
}

/** Pretend a user signed in earlier: put a session where supabase-js looks for it. */
async function seedSession(page: Page) {
  await page.addInitScript(
    ({ key, user }) => {
      const expiresAt = Math.floor(Date.now() / 1000) + 3600;
      const fakeJwt = [
        { alg: "HS256", typ: "JWT" },
        { sub: user.id, exp: expiresAt, role: "authenticated" },
      ]
        .map((part) => btoa(JSON.stringify(part)).replace(/=+$/, ""))
        .concat("signature")
        .join(".");
      localStorage.setItem(
        key,
        JSON.stringify({
          access_token: fakeJwt,
          refresh_token: "fake-refresh-token",
          token_type: "bearer",
          expires_in: 3600,
          expires_at: expiresAt,
          user: {
            ...user,
            aud: "authenticated",
            role: "authenticated",
            app_metadata: {},
            user_metadata: {},
          },
        }),
      );
    },
    { key: STORAGE_KEY, user: USER },
  );
}

test("signed-out visitors see the staff sign-in", async ({ page }) => {
  await fakeSupabase(page, { role: null });
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Drives dashboard");
  await expect(page.getByRole("heading", { name: "Staff sign-in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeEnabled();
});

test("a signed-in volunteer without a staff role is told to ask an admin", async ({ page }) => {
  await fakeSupabase(page, { role: null });
  await seedSession(page);
  await page.goto("/admin");
  await expect(page.getByText("Your account doesn't have staff access yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});

test("a coordinator sees drives and can mark attendance", async ({ page }) => {
  const patches: unknown[] = [];
  await fakeSupabase(page, { role: "coordinator", patches });
  await seedSession(page);
  await page.goto("/admin");

  const drive = page.getByRole("listitem").filter({ hasText: DRIVE.title });
  await expect(drive).toContainText("2 people registered of 50");
  // Coordinators can't delete; that's for admins.
  await expect(drive.getByRole("button", { name: /Delete/ })).toHaveCount(0);

  await drive.getByRole("button", { name: /Registrations/ }).click();
  await expect(page.getByRole("heading", { name: `Registrations: ${DRIVE.title}` })).toBeFocused();
  await expect(page.getByRole("link", { name: "91234 56789" })).toHaveAttribute(
    "href",
    "tel:+919123456789",
  );

  await page.getByRole("checkbox", { name: /Attended/ }).check();
  await expect(page.getByText("Ravi Kumar marked as attended.")).toBeVisible();
  expect(patches).toEqual([{ attended: true }]);
});

test("an admin can open the new-drive form and sees validation errors", async ({ page }) => {
  await fakeSupabase(page, { role: "admin" });
  await seedSession(page);
  await page.goto("/admin");

  await expect(page.getByRole("button", { name: /Delete/ })).toBeVisible();
  await page.getByRole("button", { name: "New drive" }).click();
  await page.getByRole("button", { name: "Save drive" }).click();
  await expect(page.getByText("At least 3 characters")).toBeVisible();
  await expect(page.getByText("Pick a date")).toBeVisible();
});

/** Where the account controls are: the menu drawer on phones, else the header (photo menu opened). */
async function openAccountArea(page: Page, isMobile: boolean, signedIn: boolean) {
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    return page.getByRole("dialog");
  }
  const header = page.getByRole("banner");
  if (signedIn) await header.getByRole("button", { name: /Account menu/ }).click();
  return header;
}

test("a signed-in admin can reach the dashboard from the header", async ({ page, isMobile }) => {
  await fakeSupabase(page, { role: "admin" });
  await seedSession(page);
  await page.goto("/");

  const area = await openAccountArea(page, isMobile, true);
  await expect(area.getByText("asha@example.org")).toBeVisible();
  await expect(area.getByRole("link", { name: "My drives" })).toHaveAttribute("href", "/account");
  await area.getByRole("link", { name: "Admin dashboard" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Drives dashboard");
});

test("signed-out visitors can find Sign in", async ({ page, isMobile }) => {
  await fakeSupabase(page, { role: null });
  await page.goto("/");
  const area = await openAccountArea(page, isMobile, false);
  await expect(area.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
});
