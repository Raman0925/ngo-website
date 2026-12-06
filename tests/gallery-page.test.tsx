import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Gallery from "~/app/routes/gallery";
import { gallery } from "~/content/misc";
import { getSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/lib/supabase/media", () => ({
  mediaUrl: (path: string) => `https://cdn.test/${path}`,
}));

// Parts of the page animate on scroll; jsdom has no IntersectionObserver.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const rows = [
  { id: "u1", photo_path: "gallery/u1.jpg", album: "Health", caption: "Eye check-up camp" },
  { id: "u2", photo_path: "gallery/u2.jpg", album: "Events", caption: "Road safety rally" },
];

type Result = { data: unknown; error: unknown };

/** Point getSupabase() at a fake whose gallery query resolves to `result`. */
function useFake(result: Result | Promise<Result>) {
  const query = fakeQuery(result);
  vi.mocked(getSupabase).mockReturnValue(asSupabase(fakeClient({ query })));
  return query;
}

function renderPage() {
  render(
    <MemoryRouter>
      <Gallery />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

/** Captions of the photo buttons in the grid, in order. */
const gridCaptions = () =>
  screen
    .getAllByRole("button", { name: /^Open image: / })
    .map((b) => b.getAttribute("aria-label")!.replace("Open image: ", ""));

const staticCaptions = (album?: string) =>
  gallery.filter((g) => !album || g.album === album).map((g) => g.caption);

const filter = (name: string) =>
  within(screen.getByRole("group", { name: "Filter by album" })).getByRole("button", { name });

beforeEach(() => {
  vi.mocked(getSupabase).mockReset();
});

describe("/gallery without uploaded photos", () => {
  it("shows exactly the built-in photos when Supabase isn't configured", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    renderPage();
    expect(gridCaptions()).toEqual(staticCaptions());
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await act(async () => {});
    expect(gridCaptions()).toEqual(staticCaptions());
  });

  it("shows exactly the built-in photos when loading fails", async () => {
    useFake({ data: null, error: { message: "Failed to fetch" } });
    renderPage();
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await act(async () => {});
    expect(gridCaptions()).toEqual(staticCaptions());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("offers every album as a filter, after All", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    renderPage();
    const group = screen.getByRole("group", { name: "Filter by album" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["All", "Education", "Health", "Community", "Events", "Environment"]);
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await act(async () => {});
  });

  it("filters the built-in photos by album", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    const user = renderPage();
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await user.click(filter("Health"));
    expect(filter("Health")).toHaveAttribute("aria-pressed", "true");
    expect(filter("All")).toHaveAttribute("aria-pressed", "false");
    expect(gridCaptions()).toEqual(staticCaptions("Health"));
  });
});

describe("/gallery with uploaded photos", () => {
  beforeEach(() => {
    useFake({ data: rows, error: null });
  });

  it("shows the uploaded photos first, then the built-in ones", async () => {
    renderPage();
    expect(
      await screen.findByRole("button", { name: "Open image: Eye check-up camp" }),
    ).toBeInTheDocument();
    expect(gridCaptions()).toEqual(["Eye check-up camp", "Road safety rally", ...staticCaptions()]);
    const img = screen.getByRole("img", { name: "Eye check-up camp" });
    expect(img).toHaveAttribute("src", "https://cdn.test/gallery/u1.jpg");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("filters uploaded and built-in photos together", async () => {
    const user = renderPage();
    await screen.findByRole("button", { name: "Open image: Eye check-up camp" });

    await user.click(filter("Health"));
    expect(gridCaptions()).toEqual(["Eye check-up camp", ...staticCaptions("Health")]);

    await user.click(filter("Events"));
    expect(gridCaptions()).toEqual(["Road safety rally", ...staticCaptions("Events")]);

    await user.click(filter("Environment"));
    expect(gridCaptions()).toEqual(staticCaptions("Environment"));

    await user.click(filter("All"));
    expect(gridCaptions()).toHaveLength(rows.length + gallery.length);
  });

  it("opens an uploaded photo in the lightbox and browses into the built-in ones", async () => {
    const user = renderPage();
    await user.click(await screen.findByRole("button", { name: "Open image: Road safety rally" }));

    const dialog = screen.getByRole("dialog", { name: "Road safety rally" });
    const total = rows.length + gallery.length;
    expect(dialog).toHaveTextContent(`2 / ${total}`);
    expect(within(dialog).getByRole("img", { name: "Road safety rally" })).toHaveAttribute(
      "src",
      "https://cdn.test/gallery/u2.jpg",
    );

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: staticCaptions()[0] })).toHaveTextContent(
      `3 / ${total}`,
    );

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("dialog", { name: "Eye check-up camp" })).toHaveTextContent(
      `1 / ${total}`,
    );

    // Wraps around from the first photo to the last.
    await user.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("dialog", { name: staticCaptions().at(-1) })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("browses only the filtered album in the lightbox", async () => {
    const user = renderPage();
    await screen.findByRole("button", { name: "Open image: Eye check-up camp" });
    await user.click(filter("Health"));
    await user.click(screen.getByRole("button", { name: "Open image: Eye check-up camp" }));
    const count = 1 + staticCaptions("Health").length;
    expect(screen.getByRole("dialog")).toHaveTextContent(`1 / ${count}`);
    await user.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("dialog", { name: staticCaptions("Health")[0] })).toHaveTextContent(
      `2 / ${count}`,
    );
  });
});

describe("/gallery when uploads arrive late", () => {
  it("keeps each built-in tile's shape when uploaded photos arrive in front of it", async () => {
    let finish: (result: Result) => void = () => {};
    useFake(new Promise<Result>((resolve) => (finish = resolve)));
    renderPage();
    const first = staticCaptions()[0]!;
    const tile = () => screen.getByRole("button", { name: `Open image: ${first}` });
    const shapeBefore = tile().style.aspectRatio;
    expect(shapeBefore).not.toBe("");
    expect(gridCaptions().indexOf(first)).toBe(0);

    await act(async () => finish({ data: rows, error: null }));
    // The tile moved two places down, but its shape stays the same.
    expect(gridCaptions().indexOf(first)).toBe(2);
    expect(tile().style.aspectRatio).toBe(shapeBefore);
  });

  it("keeps the same photo open in the lightbox", async () => {
    let finish: (result: Result) => void = () => {};
    useFake(new Promise<Result>((resolve) => (finish = resolve)));
    const user = renderPage();
    const first = staticCaptions()[0]!;
    await user.click(screen.getByRole("button", { name: `Open image: ${first}` }));
    expect(screen.getByRole("dialog", { name: first })).toHaveTextContent(`1 / ${gallery.length}`);

    finish({ data: rows, error: null });
    const total = rows.length + gallery.length;
    expect(await screen.findByText(`3 / ${total}`)).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: first })).toBeInTheDocument();
  });
});
