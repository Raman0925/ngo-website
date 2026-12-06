import type { Page } from "@playwright/test";

/** The e2e build points at https://example.supabase.co; these tests answer its REST calls. */
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

export interface FakeBackend {
  upcoming?: unknown[];
  past?: unknown[];
  taken?: { drive_id: string; taken: number }[];
  /** Response to register_for_drive. Defaults to a new registration id. */
  register?: { status: number; json: unknown };
}

export interface RestCall {
  path: string;
  body: unknown;
}

/**
 * Intercept Supabase REST requests with canned data, so tests never reach a real project.
 * Returns the list of calls made, to check what the page sent.
 */
export async function fakeSupabase(page: Page, backend: FakeBackend = {}): Promise<RestCall[]> {
  const calls: RestCall[] = [];
  await page.route("**/rest/v1/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    const url = new URL(request.url());
    const path = url.pathname.replace("/rest/v1", "");
    calls.push({ path, body: request.postDataJSON() });
    const reply = (status: number, json: unknown) => route.fulfill({ status, headers: cors, json });

    if (path === "/drives") {
      const completed = url.searchParams.get("status") === "eq.completed";
      return reply(200, completed ? (backend.past ?? []) : (backend.upcoming ?? []));
    }
    if (path === "/rpc/drive_spots_taken") return reply(200, backend.taken ?? []);
    if (path === "/rpc/register_for_drive") {
      const { status, json } = backend.register ?? {
        status: 200,
        json: "00000000-0000-4000-8000-000000000001",
      };
      return reply(status, json);
    }
    return reply(200, []);
  });
  return calls;
}
