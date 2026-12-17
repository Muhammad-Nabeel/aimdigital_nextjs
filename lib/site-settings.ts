import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { getDatabase } from "@/lib/db";
import { checkUploadedImage, coverImageSchema } from "@/lib/media";

// Site-wide settings managed in /admin/settings, stored as one row (id = 1).
export const siteSettingsSchema = z
  .object({
    // An image from the media library, or null to show the built-in logo.
    logo: coverImageSchema.nullable(),
    // The same logo with light lettering, shown in the dark theme. Without one, the dark theme
    // shows `logo` on a white box so dark lettering stays readable.
    logoDark: coverImageSchema.nullable().default(null),
    // The product screenshot on the right of the homepage hero, or null to show only its caption.
    heroImage: coverImageSchema.nullable().default(null),
  })
  .refine((settings) => settings.logo || !settings.logoDark, {
    message: "Choose the main logo before the dark-theme logo",
    path: ["logoDark"],
  });
export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const siteSettingsTag = "site-settings";
const rowId = 1;
const defaults: SiteSettings = { logo: null, logoDark: null, heroImage: null };

// Uncached: the admin and the media library's in-use check need the stored value.
export async function findSiteSettings(): Promise<SiteSettings> {
  const row = await getDatabase().siteSettings.findUnique({
    where: { id: rowId },
  });
  return row ? siteSettingsSchema.parse(row.settings) : defaults;
}

// Every public page shows the logo, so the value is cached until saveSettingsAction expires the tag.
// The cache outlives deploys: after changing the row directly (for example restoring a backup),
// save the settings once in the admin so the site picks the change up.
const cachedSiteSettings = unstable_cache(findSiteSettings, [siteSettingsTag], {
  tags: [siteSettingsTag],
});

// Falls back to the built-in logo if the settings can't be read (for example before
// `npm run db:deploy` has created the table), so the header and footer never break a page.
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    // Parsed again so a value cached by an older deploy gets the defaults for newer fields.
    return siteSettingsSchema.parse(await cachedSiteSettings());
  } catch (error) {
    console.error("Reading site settings failed; using the defaults.", error);
    return defaults;
  }
}

export async function saveSiteSettings(input: unknown) {
  const settings = siteSettingsSchema.parse(input);
  checkUploadedImage(settings.logo ?? undefined);
  checkUploadedImage(settings.logoDark ?? undefined);
  checkUploadedImage(settings.heroImage ?? undefined);
  const modifiedAt = new Date();
  await getDatabase().siteSettings.upsert({
    where: { id: rowId },
    create: { id: rowId, settings, modifiedAt },
    update: { settings, modifiedAt },
  });
}
