import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addGalleryPhoto,
  deleteGalleryPhoto,
  listGalleryPhotos,
  updateGalleryPhoto,
} from "~/features/admin/gallery/api";
import { requireSupabase } from "~/lib/supabase/client";
import type { GalleryPhoto } from "~/lib/supabase/database.types";
import { deletePhoto, uploadPhoto } from "~/lib/supabase/media";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));
vi.mock("~/lib/supabase/media", () => ({ uploadPhoto: vi.fn(), deletePhoto: vi.fn() }));

const photo: GalleryPhoto = {
  id: "p1",
  photo_path: "gallery/abc.jpg",
  album: "Health",
  caption: "Free eye check-up camp",
  published: true,
  created_by: null,
  created_at: "2026-12-05T10:00:00Z",
};

const details = { caption: "Free eye check-up camp", album: "Health" as const, published: true };
const file = new File(["x"], "camp.jpg", { type: "image/jpeg" });

/** Point requireSupabase() at a fake client whose queries resolve to `result`. */
function useFake(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
  vi.mocked(uploadPhoto).mockReset().mockResolvedValue("gallery/new.jpg");
  vi.mocked(deletePhoto).mockReset().mockResolvedValue(undefined);
});

describe("listGalleryPhotos", () => {
  it("loads every photo, hidden ones too, newest first", async () => {
    const { client, query } = useFake({ data: [photo] });
    await expect(listGalleryPhotos()).resolves.toEqual([photo]);
    expect(client.from).toHaveBeenCalledWith("gallery_photos");
    expect(query.calls).toContainEqual(["order", "created_at", { ascending: false }]);
    expect(query.calls.some(([method]) => method === "eq")).toBe(false);
  });

  it("returns an empty list when there's no data", async () => {
    useFake({ data: null });
    await expect(listGalleryPhotos()).resolves.toEqual([]);
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { message: "TypeError: Failed to fetch" } });
    await expect(listGalleryPhotos()).rejects.toThrow(
      "Could not load the photos. Check your internet connection and try again.",
    );
  });
});

describe("addGalleryPhoto", () => {
  it("uploads to the gallery folder, then saves the row with the new path", async () => {
    const saved = { ...photo, photo_path: "gallery/new.jpg" };
    const { client, query } = useFake({ data: saved });
    await expect(addGalleryPhoto(file, details)).resolves.toEqual(saved);
    expect(uploadPhoto).toHaveBeenCalledWith(file, "gallery");
    expect(client.from).toHaveBeenCalledWith("gallery_photos");
    expect(query.calls).toContainEqual(["insert", { ...details, photo_path: "gallery/new.jpg" }]);
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("deletes the uploaded file when the row can't be saved, so no orphan is left", async () => {
    useFake({ error: { code: "42501", message: "permission denied for table gallery_photos" } });
    await expect(addGalleryPhoto(file, details)).rejects.toThrow(
      "Could not save the photo. Your account isn't allowed to do this.",
    );
    expect(deletePhoto).toHaveBeenCalledWith("gallery/new.jpg");
  });

  it("saves nothing when the upload itself fails", async () => {
    const { client } = useFake({ data: photo });
    vi.mocked(uploadPhoto).mockRejectedValue(new Error("Could not upload the photo."));
    await expect(addGalleryPhoto(file, details)).rejects.toThrow("Could not upload the photo.");
    expect(client.from).not.toHaveBeenCalled();
    expect(deletePhoto).not.toHaveBeenCalled();
  });
});

describe("updateGalleryPhoto", () => {
  it("updates only the caption, album and visibility of that photo", async () => {
    const saved = { ...photo, published: false };
    const { query } = useFake({ data: saved });
    const changes = { ...details, published: false };
    await expect(updateGalleryPhoto("p1", changes)).resolves.toEqual(saved);
    expect(query.calls).toContainEqual(["update", changes]);
    expect(query.calls).toContainEqual(["eq", "id", "p1"]);
    expect(uploadPhoto).not.toHaveBeenCalled();
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { code: "23514", message: 'violates check constraint "caption"' } });
    await expect(updateGalleryPhoto("p1", details)).rejects.toThrow(
      "Could not save the photo. Some details aren't allowed.",
    );
  });
});

describe("deleteGalleryPhoto", () => {
  it("deletes the row, then the stored file", async () => {
    const { query } = useFake({ count: 1 });
    await deleteGalleryPhoto(photo);
    expect(query.calls).toContainEqual(["delete", { count: "exact" }]);
    expect(query.calls).toContainEqual(["eq", "id", "p1"]);
    expect(deletePhoto).toHaveBeenCalledWith("gallery/abc.jpg");
  });

  it("keeps the file when the row can't be deleted", async () => {
    useFake({ error: { message: "TypeError: Failed to fetch" } });
    await expect(deleteGalleryPhoto(photo)).rejects.toThrow(
      "Could not delete the photo. Check your internet connection and try again.",
    );
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("explains when nothing was deleted", async () => {
    useFake({ count: 0 });
    await expect(deleteGalleryPhoto(photo)).rejects.toThrow(
      "Could not delete the photo. Please reload and try again.",
    );
    expect(deletePhoto).not.toHaveBeenCalled();
  });
});
