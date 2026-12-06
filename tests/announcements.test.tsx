import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  isInternalLink,
  isSafeLink,
  listLiveAnnouncements,
  type PublicAnnouncement,
} from "~/features/announcements/api";
import { HomeAnnouncements } from "~/features/announcements/home-announcements";
import { getSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));

const plantation: PublicAnnouncement = {
  id: "a1",
  title: "Plantation drive this Sunday",
  message: "Join us at Tilyar Lake at 7 am.\nBring water.",
  link_url: "/events",
  link_label: "Register now",
};
const blood: PublicAnnouncement = {
  id: "a2",
  title: "Blood donation camp",
  message: "Civil hospital, 10 am to 2 pm.",
  link_url: "https://forms.example.org/blood",
  link_label: "Sign up",
};
const thanks: PublicAnnouncement = {
  id: "a3",
  title: "Thank you, volunteers",
  message: "We planted 500 saplings this month!",
  link_url: null,
  link_label: null,
};

/** Point getSupabase() at a fake client whose query resolves to `result`. */
function useFake(result: { data?: unknown; error?: unknown } | Promise<never>) {
  const query = fakeQuery(
    result instanceof Promise ? result : { data: null, error: null, ...result },
  );
  // The shared fake has no or(); record it like the other filters.
  Object.assign(query, {
    or: (...args: unknown[]) => {
      query.calls.push(["or", ...args]);
      return query;
    },
  });
  const client = fakeClient({ query });
  vi.mocked(getSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

function renderHome() {
  return render(
    <MemoryRouter>
      <HomeAnnouncements />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(getSupabase).mockReset();
});

describe("listLiveAnnouncements", () => {
  it("asks for the newest 3 live announcements", async () => {
    const { client, query } = useFake({ data: [plantation] });
    const now = new Date("2026-12-10T06:00:00Z");
    await expect(listLiveAnnouncements(3, now)).resolves.toEqual([plantation]);
    expect(client.from).toHaveBeenCalledWith("announcements");
    expect(query.calls).toEqual([
      ["select", "id, title, message, link_url, link_label"],
      // Signed-in staff can read drafts, so live-only is asked for explicitly.
      ["eq", "published", true],
      ["or", "ends_at.is.null,ends_at.gt.2026-12-10T06:00:00.000Z"],
      ["order", "created_at", { ascending: false }],
      ["limit", 3],
    ]);
  });

  it("uses a limit of 3 by default", async () => {
    const { query } = useFake({ data: [] });
    await listLiveAnnouncements();
    expect(query.calls).toContainEqual(["limit", 3]);
  });

  it("returns an empty list when there is no data", async () => {
    useFake({ data: null });
    await expect(listLiveAnnouncements()).resolves.toEqual([]);
  });

  it("returns an empty list when Supabase isn't set up", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    await expect(listLiveAnnouncements()).resolves.toEqual([]);
  });

  it("throws the error when the request fails", async () => {
    const error = { message: "Failed to fetch" };
    useFake({ error });
    await expect(listLiveAnnouncements()).rejects.toBe(error);
  });
});

describe("isInternalLink", () => {
  it.each([
    ["/events", true],
    ["/blog/post#top", true],
    ["https://example.org", false],
    ["//example.org", false],
    // Browsers treat a backslash like a slash, so this is another website.
    ["/\\example.org", false],
    ["/", false],
  ])("%s → %s", (url, expected) => {
    expect(isInternalLink(url)).toBe(expected);
  });
});

describe("isSafeLink", () => {
  it.each([
    ["/events", true],
    ["https://forms.example.org", true],
    ["//example.org", false],
    ["/\\example.org", false],
    ["http://example.org", false],
    ["javascript:alert(1)", false],
    ["mailto:a@b.co", false],
  ])("%s → %s", (url, expected) => {
    expect(isSafeLink(url)).toBe(expected);
  });
});

describe("HomeAnnouncements", () => {
  it("shows nothing while loading", () => {
    useFake(new Promise<never>(() => {}));
    const { container } = renderHome();
    expect(container).toBeEmptyDOMElement();
  });

  it("shows nothing when there are no live announcements", async () => {
    const { client } = useFake({ data: [] });
    const { container } = renderHome();
    await waitFor(() => expect(client.from).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it("shows nothing when Supabase isn't set up", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    const { container } = renderHome();
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it("shows nothing when loading fails", async () => {
    const { client } = useFake({ error: { message: "Failed to fetch" } });
    const { container } = renderHome();
    await waitFor(() => expect(client.from).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it("shows each announcement with its title and message", async () => {
    useFake({ data: [plantation, blood, thanks] });
    renderHome();
    const section = await screen.findByRole("region", { name: "Announcements" });
    const items = within(section).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(within(items[0]!).getByRole("heading", { level: 3 })).toHaveTextContent(
      plantation.title,
    );
    expect(items[0]).toHaveTextContent("Join us at Tilyar Lake at 7 am. Bring water.");
    expect(items[2]).toHaveTextContent(thanks.message);
  });

  it("opens pages on this site in place", async () => {
    useFake({ data: [plantation] });
    renderHome();
    const link = await screen.findByRole("link", { name: "Register now" });
    expect(link).toHaveAttribute("href", "/events");
    expect(link).not.toHaveAttribute("target");
  });

  it("opens other sites in a new tab, safely", async () => {
    useFake({ data: [blood] });
    renderHome();
    const link = await screen.findByRole("link", { name: "Sign up (opens in a new tab)" });
    expect(link).toHaveAttribute("href", "https://forms.example.org/blood");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it.each(["javascript:alert(1)", "//evil.example", "/\\evil.example", "http://example.org"])(
    "shows no button for the unsafe link %s",
    async (url) => {
      useFake({ data: [{ ...plantation, link_url: url }] });
      renderHome();
      await screen.findByRole("heading", { name: plantation.title });
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      expect(screen.queryByText("Register now")).not.toBeInTheDocument();
    },
  );

  it("shows no button when there is no link", async () => {
    useFake({ data: [thanks] });
    renderHome();
    await screen.findByRole("heading", { name: thanks.title });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
