"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { checkCredentials, createSession, destroySession, requireAdmin, setupAdmin, takeAttempt } from "@/lib/admin/auth";
import { deletePost, findPostById, savePost } from "@/lib/blog-store";
import { deleteCaseStudy, findCaseStudyById, saveCaseStudy } from "@/lib/case-studies";
import { clientsTag, deleteClient, deleteTestimonial, findClientById, findTestimonialById, moveEntry, saveClient, saveTestimonial } from "@/lib/clients";
import { listMediaItems, mediaUsage } from "@/lib/admin/media";
import { mediaKeyPattern } from "@/lib/media";
import { deleteMedia, isStorageConfigured, mediaUrl } from "@/lib/media-storage";
import { saveSiteSettings, siteSettingsTag } from "@/lib/site-settings";
import { site } from "@/config/site";
import { saveMailSettings } from "@/lib/mail-settings";
import { describeMailError, mailer, mailSettings } from "@/lib/mailer";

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

// Client logos appear on the homepage, project cards and case studies: expire the cache and
// re-render every route.
function refreshClients() {
  updateTag(clientsTag);
  revalidatePath("/", "layout");
}
const deleteInput = z.object({ id: z.uuid(), version: z.number().int().positive() });

export async function saveClientAction(input: unknown) {
  await requireAdmin();
  try {
    const id = await saveClient(input);
    const saved = await findClientById(id);
    if (!saved) return { error: "The saved client could not be loaded. Refresh the page." };
    refreshClients();
    return { id, version: saved.version };
  } catch (error) {
    return saveError(error, "The client could not be saved. Your changes are still in the form. Please try again.");
  }
}

export async function deleteClientAction(input: unknown) {
  await requireAdmin();
  const parsed = deleteInput.safeParse(input);
  if (!parsed.success) return { error: "Invalid client. Refresh and try again." };
  try {
    await deleteClient(parsed.data.id, parsed.data.version);
    refreshClients();
    return { success: true };
  } catch {
    return { error: "The client changed or could not be deleted. Refresh the list and try again." };
  }
}

export async function saveTestimonialAction(input: unknown) {
  await requireAdmin();
  try {
    const id = await saveTestimonial(input);
    const saved = await findTestimonialById(id);
    if (!saved) return { error: "The saved testimonial could not be loaded. Refresh the page." };
    refreshClients();
    return { id, version: saved.version };
  } catch (error) {
    return saveError(error, "The testimonial could not be saved. Your changes are still in the form. Please try again.");
  }
}

export async function deleteTestimonialAction(input: unknown) {
  await requireAdmin();
  const parsed = deleteInput.safeParse(input);
  if (!parsed.success) return { error: "Invalid testimonial. Refresh and try again." };
  try {
    await deleteTestimonial(parsed.data.id, parsed.data.version);
    refreshClients();
    return { success: true };
  } catch {
    return { error: "The testimonial changed or could not be deleted. Refresh the list and try again." };
  }
}

// Moves a client or testimonial one place up or down in the order the site shows them.
export async function moveEntryAction(input: unknown) {
  await requireAdmin();
  const parsed = z.object({ kind: z.enum(["client", "testimonial"]), id: z.uuid(), direction: z.enum(["up", "down"]) }).safeParse(input);
  if (!parsed.success) return { error: "Invalid entry. Refresh and try again." };
  try {
    await moveEntry(parsed.data.kind, parsed.data.id, parsed.data.direction);
    refreshClients();
    return { success: true };
  } catch (error) {
    console.error("Reordering failed", error);
    return { error: "The order couldn't be changed. Refresh the list and try again." };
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

// Email (Resend) settings for the quote and demo-link forms. Read on every send, so no cache to expire.
export async function saveMailSettingsAction(input: unknown) {
  await requireAdmin();
  try {
    await saveMailSettings(input);
    return { success: true };
  } catch (error) {
    return saveError(error, "The email settings could not be saved. Please try again.");
  }
}

// Sends one email to the forms' inbox with the settings now in use, so the admin can see they work.
export async function sendTestEmailAction() {
  await requireAdmin();
  try {
    if (!(await takeAttempt("mail-test", 10))) return { error: "Too many test emails. Wait 15 minutes and try again." };
  } catch {
    return { error: "The test couldn't start. Please check the database connection and try again." };
  }
  const settings = await mailSettings();
  if (!settings) return { error: "Email isn't set up yet. Save your Resend API key first." };
  const sentAt = new Date();
  try {
    const sent = await mailer.send(settings, {
      to: site.email,
      replyTo: site.email,
      subject: "Test email from the AIM Digital website",
      text: [
        "This is a test email from the AIM Digital website admin.",
        "",
        "If you can read this, quote requests and demo-link requests from the website will reach this inbox.",
        "",
        `Sent through Resend from ${settings.from}`,
        `Sent at: ${sentAt.toLocaleString("en-GB", { timeZone: "Europe/London" })} (UK time)`,
      ].join("\n"),
      idempotencyKey: `test-${sentAt.getTime()}`,
    });
    if (!sent) return { error: "Resend didn't confirm the email. Check the Resend dashboard (Emails) and try again." };
    return { success: true, to: site.email };
  } catch (error) {
    console.error("Test email failed", error);
    return { error: describeMailError(error, settings) };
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
