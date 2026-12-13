"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { checkCredentials, createSession, destroySession, requireAdmin, setupAdmin } from "@/lib/admin/auth";
import { deletePost, findPostById, savePost } from "@/lib/blog-store";
import { deleteCaseStudy, findCaseStudyById, saveCaseStudy } from "@/lib/case-studies";
import { listMediaItems, mediaUsage } from "@/lib/admin/media";
import { mediaKeyPattern } from "@/lib/media";
import { deleteMedia, isStorageConfigured, mediaUrl } from "@/lib/media-storage";
import { saveSiteSettings, siteSettingsTag } from "@/lib/site-settings";

export type AuthState = { error: string };
const credentials = z.object({ email: z.email().max(254).transform((value) => value.toLowerCase()), password: z.string().min(1).max(256) });

export async function loginAction(_state: AuthState, form: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter a valid email address and password." };
  try {
    if (!(await checkCredentials(parsed.data.email, parsed.data.password))) return { error: "Sign-in failed. Check your details, or wait 15 minutes if you have tried several times." };
    await createSession();
  } catch { return { error: "Sign-in is unavailable. Please check the database connection and try again." }; }
  redirect("/admin/posts");
}

export async function setupAction(_state: AuthState, form: FormData): Promise<AuthState> {
  const parsed = credentials.extend({ password: z.string().min(12).max(256), token: z.string().regex(/^[a-f0-9]{64}$/), confirm: z.string() }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter a valid email, setup key and a password with at least 12 characters." };
  if (parsed.data.password !== parsed.data.confirm) return { error: "The passwords do not match." };
  try {
    const created = await setupAdmin(parsed.data.email, parsed.data.password, parsed.data.token);
    if (!created) return { error: "This setup link is invalid, expired or already used. Generate a new key with npm run admin:setup-key." };
    await createSession();
  } catch { return { error: "Account setup failed. Check your database connection and try again." }; }
  redirect("/admin/posts");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// Shows validation and editor messages; hides database and connection details.
function saveError(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) return { error: error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" · ") };
  if (error instanceof Error && !/SQL|database|prisma|connect|fetch|credentials|token/i.test(error.message)) return { error: error.message };
  return { error: fallback };
}

function refreshBlog() {
  revalidatePath("/");
  revalidatePath("/blog", "layout");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/admin", "layout");
}

export async function saveBlogAction(input: unknown) {
  await requireAdmin();
  try {
    const id = await savePost(input);
    const saved = await findPostById(id);
    if (!saved) return { error: "The saved article could not be loaded. Refresh the page." };
    refreshBlog();
    return { id, version: saved.version, modifiedAt: saved.modifiedAt };
  } catch (error) {
    return saveError(error, "The article could not be saved. Your changes are still in the editor. Please try again.");
  }
}

export async function deleteBlogAction(input: unknown) {
  await requireAdmin();
  const parsed = z.object({ id: z.uuid(), version: z.number().int().positive() }).safeParse(input);
  if (!parsed.success) return { error: "Invalid article. Refresh and try again." };
  try {
    await deletePost(parsed.data.id, parsed.data.version);
    refreshBlog();
    return { success: true };
  } catch {
    return { error: "The article changed or could not be deleted. Refresh the list and try again." };
  }
}

function refreshCaseStudies() {
  revalidatePath("/case-studies", "layout");
  revalidatePath("/work");
  revalidatePath("/admin", "layout");
}

export async function saveCaseStudyAction(input: unknown) {
  await requireAdmin();
  try {
    const id = await saveCaseStudy(input);
    const saved = await findCaseStudyById(id);
    if (!saved) return { error: "The saved case study could not be loaded. Refresh the page." };
    refreshCaseStudies();
    return { id, version: saved.version };
  } catch (error) {
    return saveError(error, "The case study could not be saved. Your changes are still in the editor. Please try again.");
  }
}

export async function deleteCaseStudyAction(input: unknown) {
  await requireAdmin();
  const parsed = z.object({ id: z.uuid(), version: z.number().int().positive() }).safeParse(input);
  if (!parsed.success) return { error: "Invalid case study. Refresh and try again." };
  try {
    await deleteCaseStudy(parsed.data.id, parsed.data.version);
    refreshCaseStudies();
    return { success: true };
  } catch {
    return { error: "The case study changed or could not be deleted. Refresh the list and try again." };
  }
}

// The logo is on every page: expire the cached settings and re-render every route.
export async function saveSettingsAction(input: unknown) {
  await requireAdmin();
  try {
    await saveSiteSettings(input);
    updateTag(siteSettingsTag);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    return saveError(error, "The settings could not be saved. Please try again.");
  }
}

const storageMissing ="Media storage isn't set up yet. Add the CLOUDFLARE_R2_* settings, then restart the site.";

// For the cover picker's media library dialog.
export async function listMediaAction() {
  await requireAdmin();
  if (!isStorageConfigured()) return { error: storageMissing };
  try {
    return { items: await listMediaItems() };
  } catch (error) {
    console.error("Listing media failed", error);
    return { error: "The media library couldn't be loaded. Try again in a moment." };
  }
}

// Files used as a cover or as the logo are kept, so deleting can't leave a page without its image.
export async function deleteMediaAction(key: unknown) {
  await requireAdmin();
  if (!isStorageConfigured()) return { error: storageMissing };
  const parsed = z.string().regex(mediaKeyPattern).safeParse(key);
  if (!parsed.success) return { error: "This file can't be deleted from here." };
  try {
    const usedBy = (await mediaUsage()).get(mediaUrl(parsed.data)) ?? [];
    if (usedBy.length)
      return { error: `Still used by ${usedBy.map((use) => `“${use.title}”`).join(", ")}. Choose a different image there first.` };
    await deleteMedia(parsed.data);
    revalidatePath("/admin/media");
    return { success: true };
  } catch (error) {
    console.error("Deleting media failed", error);
    return { error: "The file couldn't be deleted. Try again in a moment." };
  }
}
