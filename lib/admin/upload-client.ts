import { maxUploadBytes } from "@/lib/media";

// Browser side of /admin/upload, shared by the cover picker and the media library.
export const uploadAccept = "image/jpeg,image/png,image/webp,image/avif";
export const maxUploadMegabytes = maxUploadBytes / 1024 / 1024;

export async function uploadImage(
  file: File,
): Promise<{ url: string } | { error: string }> {
  if (file.size > maxUploadBytes)
    return {
      error: `Upload an image under ${maxUploadMegabytes} MB.`,
    };
  try {
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/admin/upload", { method: "POST", body });
    const result: { url?: unknown; error?: unknown } = await response
      .json()
      .catch(() => ({}));
    if (response.ok && typeof result.url === "string")
      return { url: result.url };
    return {
      error:
        typeof result.error === "string"
          ? result.error
          : "The upload failed. Try again.",
    };
  } catch {
    return { error: "The upload failed. Check your connection and try again." };
  }
}
