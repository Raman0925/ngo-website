import { requireSupabase, supabaseConfig } from "./client";

const BUCKET = "media";
export type MediaFolder = "team" | "gallery";

const MAX_PHOTO_SIDE = 1600;
export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function mediaUrl(path: string): string {
  const config = supabaseConfig();
  if (!config) return "";
  const safePath = path.split("/").map(encodeURIComponent).join("/");
  return `${config.url}/storage/v1/object/public/${BUCKET}/${safePath}`;
}

export function fitWithin(width: number, height: number, max = MAX_PHOTO_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export function photoProblem(file: File): string {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP photo.";
  if (file.size > MAX_PHOTO_BYTES) return "That photo is too large (over 15 MB).";
  return "";
}

async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not read that photo.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not read that photo."))),
      "image/jpeg",
      0.85,
    ),
  );
}

export async function uploadPhoto(file: File, folder: MediaFolder): Promise<string> {
  const problem = photoProblem(file);
  if (problem) throw new Error(problem);
  const blob = await shrinkPhoto(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await requireSupabase()
    .storage.from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw new Error("Could not upload the photo. Please try again.", { cause: error });
  return path;
}

export async function deletePhoto(path: string): Promise<void> {
  await requireSupabase()
    .storage.from(BUCKET)
    .remove([path])
    .catch(() => undefined);
}
