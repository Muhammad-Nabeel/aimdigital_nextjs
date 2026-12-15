import "server-only";
import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import sharp from "sharp";
import {
  mediaBaseUrl,
  mediaFileName,
  mediaKeyPattern,
  uploadFolder,
} from "@/lib/media";

const maxWidth = 1600;
// sharp names AVIF "heif". SVG, GIF and TIFF are refused.
const acceptedFormats = new Set(["jpeg", "png", "webp", "heif"]);
const decode = { limitInputPixels: 40_000_000, failOn: "error" } as const;

// Messages that are safe to show to the admin.
export class UploadError extends Error {}

// Re-encoding to WebP drops metadata such as GPS location, applies the camera's rotation and caps the width.
export async function prepareCover(input: Buffer) {
  const metadata = await sharp(input, decode)
    .metadata()
    .catch(() => {
      throw new UploadError("This file couldn't be read as an image.");
    });
  if (!metadata.format || !acceptedFormats.has(metadata.format))
    throw new UploadError("Upload a JPEG, PNG, WebP or AVIF image.");
  if (metadata.format === "heif" && metadata.compression !== "av1")
    throw new UploadError(
      "HEIC photos aren't supported. Save the photo as JPEG and upload it again.",
    );
  try {
    const { data, info } = await sharp(input, decode)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    throw new UploadError("This file couldn't be read as an image.");
  }
}

let client: S3Client | undefined;
function storage() {
  const endpoint = process.env.CLOUDFLARE_R2_ENDPOINT;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const baseUrl = mediaBaseUrl();
  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !baseUrl)
    return null;
  client ??= new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    // Send checksums only when an operation requires them, as R2's S3 compatibility guide advises.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { client, bucket, baseUrl };
}
function requireStorage() {
  const target = storage();
  if (!target) throw new Error("Cloudflare R2 is not configured.");
  return target;
}

export const isStorageConfigured = () => storage() !== null;

// Stored as covers/<uuid>/<name>.webp: the id keeps keys unique, the name keeps them readable.
export async function storeCover(data: Buffer, originalName = "") {
  const target = requireStorage();
  const key = `${uploadFolder}/${randomUUID()}/${mediaFileName(originalName)}.webp`;
  await target.client.send(
    new PutObjectCommand({
      Bucket: target.bucket,
      Key: key,
      Body: data,
      ContentType: "image/webp",
      // Keys are never reused, so browsers and Cloudflare can cache each file for a year.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${target.baseUrl}/${key}`;
}

export type StoredMedia = {
  key: string;
  url: string;
  size: number;
  uploadedAt: string;
};

// Newest first. Only keys this site writes are listed, so other files in the bucket are left alone.
export async function listMedia(): Promise<StoredMedia[]> {
  const target = requireStorage();
  const items: StoredMedia[] = [];
  let token: string | undefined;
  do {
    const page = await target.client.send(
      new ListObjectsV2Command({
        Bucket: target.bucket,
        Prefix: `${uploadFolder}/`,
        ContinuationToken: token,
      }),
    );
    for (const object of page.Contents ?? []) {
      if (!object.Key || !mediaKeyPattern.test(object.Key)) continue;
      items.push({
        key: object.Key,
        url: `${target.baseUrl}/${object.Key}`,
        size: object.Size ?? 0,
        uploadedAt: (object.LastModified ?? new Date(0)).toISOString(),
      });
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return items.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export async function deleteMedia(key: string) {
  if (!mediaKeyPattern.test(key)) throw new Error("Invalid media key.");
  const target = requireStorage();
  await target.client.send(
    new DeleteObjectCommand({ Bucket: target.bucket, Key: key }),
  );
}

export const mediaUrl = (key: string) => `${requireStorage().baseUrl}/${key}`;
