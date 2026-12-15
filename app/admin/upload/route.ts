import { currentAdmin } from "@/lib/admin/auth";
import { maxUploadBytes } from "@/lib/media";
import {
  isStorageConfigured,
  prepareCover,
  storeCover,
  UploadError,
} from "@/lib/media-storage";

// A Route Handler rather than a Server Action: actions are capped at 1 MB, and raising that cap
// would raise it for every action on the site.
const fail = (error: string, status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  // Check the session before reading the body, so only the admin can send large files.
  // The session cookie is SameSite=Strict, so other sites can't upload with it.
  if (!(await currentAdmin()))
    return fail("Your session has ended. Sign in again, then upload.", 401);
  if (!isStorageConfigured())
    return fail(
      "Image uploads aren't set up yet. Add the CLOUDFLARE_R2_* settings, then restart the site.",
      503,
    );
  const tooLarge = `Upload an image under ${maxUploadBytes / 1024 / 1024} MB.`;
  const length = Number(request.headers.get("content-length"));
  if (!length)
    return fail("The upload was empty. Choose an image and try again.", 411);
  // Multipart boundaries and headers add a little to the file size.
  if (length > maxUploadBytes + 64 * 1024) return fail(tooLarge, 413);

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return fail("The upload couldn't be read. Try again.", 400);
  }
  if (!(file instanceof File) || file.size === 0)
    return fail("Choose an image to upload.", 400);
  if (file.size > maxUploadBytes) return fail(tooLarge, 413);

  try {
    const cover = await prepareCover(Buffer.from(await file.arrayBuffer()));
    const url = await storeCover(cover.data, file.name);
    return Response.json({ url, width: cover.width, height: cover.height });
  } catch (error) {
    if (error instanceof UploadError) return fail(error.message, 422);
    console.error("Cover upload failed", error);
    return fail(
      "The image couldn't be saved to storage. Try again in a moment.",
      502,
    );
  }
}
