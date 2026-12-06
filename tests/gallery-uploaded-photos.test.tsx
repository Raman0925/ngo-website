import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GalleryImage } from "~/features/gallery/gallery-image";
import {
  entryKey,
  isUploaded,
  listUploadedPhotos,
  useUploadedPhotos,
  type UploadedGalleryItem,
} from "~/features/gallery/uploaded-photos";
import { getSupabase } from "~/lib/supabase/client";
import { mediaUrl } from "~/lib/supabase/media";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/lib/supabase/media", () => ({ mediaUrl: vi.fn() }));

const row = {
  id: "p1",
  photo_path: "gallery/p1.jpg",
  album: "Health",
  caption: "Eye check-up camp",
};
const uploaded: UploadedGalleryItem = {
  id: "p1",
  src: "https://cdn.test/gallery/p1.jpg",
  album: "Health",
  caption: "Eye check-up camp",
};

function useFake(result: { data?: unknown; error?: unknown }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(getSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

beforeEach(() => {
  vi.mocked(getSupabase).mockReset();
  vi.mocked(mediaUrl).mockImplementation((path) => `https://cdn.test/${path}`);
});

describe("listUploadedPhotos", () => {
  it("loads only published photos, newest first, with their public URLs", async () => {
    const { client, query } = useFake({ data: [row] });
    await expect(listUploadedPhotos()).resolves.toEqual([uploaded]);
    expect(client.from).toHaveBeenCalledWith("gallery_photos");
    expect(query.calls).toContainEqual(["select", "id, photo_path, album, caption"]);
    expect(query.calls).toContainEqual(["eq", "published", true]);
    expect(query.calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });

  it("returns nothing when Supabase isn't configured", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    await expect(listUploadedPhotos()).resolves.toEqual([]);
  });

  it("returns nothing when there's no data", async () => {
    useFake({ data: null });
    await expect(listUploadedPhotos()).resolves.toEqual([]);
  });

  it("skips photos without a URL", async () => {
    useFake({ data: [row] });
    vi.mocked(mediaUrl).mockReturnValue("");
    await expect(listUploadedPhotos()).resolves.toEqual([]);
  });

  it("throws when the request fails", async () => {
    const error = { message: "Failed to fetch" };
    useFake({ error });
    await expect(listUploadedPhotos()).rejects.toBe(error);
  });
});

describe("useUploadedPhotos", () => {
  it("starts empty, then has the photos", async () => {
    useFake({ data: [row] });
    const { result } = renderHook(() => useUploadedPhotos());
    expect(result.current).toEqual([]);
    await waitFor(() => expect(result.current).toEqual([uploaded]));
  });

  it("stays empty when loading fails", async () => {
    useFake({ error: { message: "Failed to fetch" } });
    const { result } = renderHook(() => useUploadedPhotos());
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await act(async () => {});
    expect(result.current).toEqual([]);
  });

  it("stays empty without Supabase", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    const { result } = renderHook(() => useUploadedPhotos());
    await waitFor(() => expect(getSupabase).toHaveBeenCalled());
    await act(async () => {});
    expect(result.current).toEqual([]);
  });
});

describe("gallery entries", () => {
  const builtIn = { image: "fieldTeam", album: "Environment" as const, caption: "Team Sahas" };

  it("tells uploaded and built-in photos apart", () => {
    expect(isUploaded(uploaded)).toBe(true);
    expect(isUploaded(builtIn)).toBe(false);
  });

  it("gives each a stable key", () => {
    expect(entryKey(uploaded)).toBe("upload-p1");
    expect(entryKey(builtIn)).toBe("fieldTeam-Team Sahas");
  });

  it("renders an uploaded photo as a lazy image with the caption as alt text", () => {
    render(<GalleryImage item={uploaded} className="extra" />);
    const img = screen.getByRole("img", { name: "Eye check-up camp" });
    expect(img).toHaveAttribute("src", uploaded.src);
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    expect(img).toHaveClass("extra", "object-cover");
  });

  it("renders a built-in photo through the image registry", () => {
    render(<GalleryImage item={builtIn} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("srcset");
    expect(img.getAttribute("alt")).toBeTruthy();
  });
});
