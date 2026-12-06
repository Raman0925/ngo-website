import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requireSupabase, supabaseConfig } from "~/lib/supabase/client";
import { deletePhoto, fitWithin, mediaUrl, photoProblem, uploadPhoto } from "~/lib/supabase/media";

vi.mock("~/lib/supabase/client", () => ({
  supabaseConfig: vi.fn(),
  requireSupabase: vi.fn(),
}));

const upload = vi.fn();
const remove = vi.fn();
const from = vi.fn(() => ({ upload, remove }));

function photo(type = "image/png", size = 1000) {
  const file = new File(["x"], "photo.png", { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

beforeEach(() => {
  vi.mocked(supabaseConfig).mockReturnValue({ url: "https://abc.supabase.co", key: "k" });
  vi.mocked(requireSupabase).mockReturnValue({ storage: { from } } as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  upload.mockReset();
  remove.mockReset();
});

describe("mediaUrl", () => {
  it("builds the public URL of a stored photo", () => {
    expect(mediaUrl("team/a.jpg")).toBe(
      "https://abc.supabase.co/storage/v1/object/public/media/team/a.jpg",
    );
  });

  it("encodes each part of the path but keeps the folders", () => {
    expect(mediaUrl("gallery/a b#.jpg")).toBe(
      "https://abc.supabase.co/storage/v1/object/public/media/gallery/a%20b%23.jpg",
    );
  });

  it("is empty when the build has no Supabase settings", () => {
    vi.mocked(supabaseConfig).mockReturnValue(null);
    expect(mediaUrl("team/a.jpg")).toBe("");
  });
});

describe("fitWithin", () => {
  it("shrinks a wide photo so its longest side fits", () => {
    expect(fitWithin(3200, 1800)).toEqual({ width: 1600, height: 900 });
  });

  it("shrinks a tall photo so its longest side fits", () => {
    expect(fitWithin(1000, 4000, 2000)).toEqual({ width: 500, height: 2000 });
  });

  it("never makes a small photo bigger", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("photoProblem", () => {
  it("accepts JPG, PNG and WebP photos", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(photoProblem(photo(type))).toBe("");
    }
  });

  it("refuses other file types", () => {
    expect(photoProblem(photo("image/gif"))).toBe("Choose a JPG, PNG or WebP photo.");
    expect(photoProblem(photo("application/pdf"))).toBe("Choose a JPG, PNG or WebP photo.");
  });

  it("refuses files over 15 MB", () => {
    expect(photoProblem(photo("image/jpeg", 16 * 1024 * 1024))).toBe(
      "That photo is too large (over 15 MB).",
    );
  });
});

describe("uploadPhoto", () => {
  let context: {
    fillStyle: string;
    fillRect: ReturnType<typeof vi.fn>;
    drawImage: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 3200, height: 1600, close: vi.fn() })),
    );
    context = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) =>
      done(new Blob(["jpeg"], { type: "image/jpeg" })),
    );
  });

  it("shrinks the photo and uploads it as a JPEG into the folder", async () => {
    upload.mockResolvedValue({ error: null });
    const path = await uploadPhoto(photo(), "gallery");

    expect(path).toMatch(/^gallery\/[0-9a-f-]{36}\.jpg$/);
    expect(from).toHaveBeenCalledWith("media");
    expect(upload).toHaveBeenCalledWith(path, expect.any(Blob), {
      contentType: "image/jpeg",
      cacheControl: "31536000",
    });
    expect(context.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1600, 800);
  });

  it("paints a white background so transparent PNGs don't turn black", async () => {
    upload.mockResolvedValue({ error: null });
    await uploadPhoto(photo(), "team");
    expect(context.fillStyle).toBe("#ffffff");
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1600, 800);
    expect(context.fillRect.mock.invocationCallOrder[0]).toBeLessThan(
      context.drawImage.mock.invocationCallOrder[0]!,
    );
  });

  it("refuses an unsupported file before uploading anything", async () => {
    await expect(uploadPhoto(photo("image/gif"), "team")).rejects.toThrow(
      "Choose a JPG, PNG or WebP photo.",
    );
    expect(upload).not.toHaveBeenCalled();
  });

  it("explains a failed upload in plain words", async () => {
    upload.mockResolvedValue({ error: { message: "storage down" } });
    await expect(uploadPhoto(photo(), "team")).rejects.toThrow(
      "Could not upload the photo. Please try again.",
    );
  });
});

describe("deletePhoto", () => {
  it("removes the stored file", async () => {
    remove.mockResolvedValue({ data: [], error: null });
    await deletePhoto("team/a.jpg");
    expect(remove).toHaveBeenCalledWith(["team/a.jpg"]);
  });

  it("ignores failures, since a leftover file is harmless", async () => {
    remove.mockRejectedValue(new Error("offline"));
    await expect(deletePhoto("team/a.jpg")).resolves.toBeUndefined();
  });
});
