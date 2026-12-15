import "server-only";
import { z } from "zod";
import { getDatabase } from "@/lib/db";
import type { MailSettings } from "@/lib/mailer";

// Email (Resend) settings managed in /admin/settings. Stored in the site_settings
// table as row 2 (row 1 holds the site settings), so no migration is needed.
// The API key is write-only: the admin page never receives it.
const rowId = 2;

const email = z.string().trim().max(254).pipe(z.email());
const apiKey = z
  .string()
  .trim()
  .regex(/^re_[A-Za-z0-9_-]{8,200}$/, {
    message: "Paste a Resend API key. It starts with re_",
  });

const storedSchema = z.object({ apiKey, from: email });

// What the admin form sends: an empty key keeps the saved one.
export const mailSettingsInputSchema = z.object({
  apiKey: z.union([z.literal(""), apiKey]),
  from: email,
});

// Safe to send to the admin page.
export type MailSettingsView = {
  from: string;
  hasApiKey: boolean;
  keyHint: string | null; // the key's last 4 characters, to tell keys apart
};

// A row saved in an older format (the earlier Zoho SMTP settings) counts as not saved.
async function readStored(): Promise<MailSettings | null> {
  const row = await getDatabase().siteSettings.findUnique({
    where: { id: rowId },
  });
  const parsed = storedSchema.safeParse(row?.settings);
  return parsed.success ? parsed.data : null;
}

// For sending. Null when nothing is saved, or when there is no database
// (for example in tests), so the mailer falls back to the RESEND_* settings.
export async function findStoredMailSettings(): Promise<MailSettings | null> {
  if (!process.env.DATABASE_URL) return null;
  return readStored();
}

export async function findMailSettingsView(): Promise<MailSettingsView | null> {
  const stored = await readStored();
  if (!stored) return null;
  return {
    from: stored.from,
    hasApiKey: true,
    keyHint: stored.apiKey.slice(-4),
  };
}

export async function saveMailSettings(input: unknown) {
  const parsed = mailSettingsInputSchema.parse(input);
  const key = parsed.apiKey || (await readStored())?.apiKey;
  if (!key) throw new Error("Paste your Resend API key.");
  const settings = storedSchema.parse({ apiKey: key, from: parsed.from });
  const modifiedAt = new Date();
  await getDatabase().siteSettings.upsert({
    where: { id: rowId },
    create: { id: rowId, settings, modifiedAt },
    update: { settings, modifiedAt },
  });
}
