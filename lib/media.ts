import { z } from "zod";

// Shared by the content schemas, next.config.ts, the admin and the upload route, so keep it free of
// server-only imports. Uploads are stored in Cloudflare R2 and served from CLOUDFLARE_R2_PUBLIC_URL as
// covers/<uuid>/<name>.webp. The first uploads used covers/<uuid>.webp, which stays valid.
export const uploadFolder = "covers";
export const maxUploadBytes = 8 * 1024 * 1024;

const keyBody = "[a-f0-9-]{36}(?:\\/[a-z0-9]+(?:-[a-z0-9]+)*)?\\.webp";
export const mediaKeyPattern = new RegExp(`^${uploadFolder}\\/${keyBody}$`);

export function mediaBaseUrl() {
  const value = process.env.CLOUDFLARE_R2_PUBLIC_URL?.trim().replace(
    /\/+$/,
    "",
  );
  return value || undefined;
}

// Library images in public/brand, or an uploaded cover. The host is checked when content is saved
// (checkUploadedImage), not on every read, so a missing setting can't break published pages.
export const coverImageSchema = z
  .string()
  .regex(
    new RegExp(
      `^(?:\\/brand\\/[a-zA-Z0-9._-]+|https:\\/\\/[a-z0-9.-]+(?::\\d+)?\\/${uploadFolder}\\/${keyBody})$`,
    ),
    "Choose a library image or upload a cover",
  );

export function checkUploadedImage(src: string | undefined) {
  if (!src?.startsWith("https://")) return;
  const base = mediaBaseUrl();
  if (!base || !src.startsWith(`${base}/${uploadFolder}/`))
    throw new Error(
      "This cover isn't in the site's media storage. Upload the image again.",
    );
}

// "Team Photo (1).JPG" → "team-photo-1". Keeps names readable in the media library and in image search.
export function mediaFileName(original: string) {
  const name = (original.split(/[\\/]/).at(-1) ?? "")
    .replace(/\.[^.]*$/, "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  return name || "image";
}

// The name shown in the admin: "team-photo.webp", or "<uuid>.webp" for older uploads.
export const mediaDisplayName = (key: string) => key.split("/").at(-1) ?? key;
