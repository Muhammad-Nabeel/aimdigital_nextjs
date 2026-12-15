import { findStoredMailSettings } from "@/lib/mail-settings";
import { site } from "@/config/site";

// Website email (quote and demo-link requests) is sent through Resend's API to
// our own inbox, site.email. Resend only sends from an address on a domain
// verified in the Resend dashboard.
// Settings saved in /admin/settings win; RESEND_API_KEY and RESEND_FROM_EMAIL are the fallback.
export async function mailSettings(): Promise<MailSettings | null> {
  try {
    const stored = await mailer.stored();
    if (stored) return stored;
  } catch (error) {
    console.error(
      "Reading the saved email settings failed; using RESEND_*.",
      error,
    );
  }
  return envMailSettings();
}

export type MailSettings = { apiKey: string; from: string };

export function envMailSettings(): MailSettings | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    from: process.env.RESEND_FROM_EMAIL?.trim() || site.email,
  };
}

export type Mail = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  // Resend sends a request with the same key only once in 24 hours, so a
  // retried form submission doesn't arrive twice.
  idempotencyKey: string;
};

// Resend's reply when it refuses an email.
export class MailError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const senderName = "AIM Digital website";

// An object so tests can replace send and stored without a network or a database.
export const mailer = {
  stored: findStoredMailSettings,
  async send(settings: MailSettings, mail: Mail) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": mail.idempotencyKey,
      },
      body: JSON.stringify({
        from: `${senderName} <${settings.from}>`,
        to: [mail.to],
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const body = (await response.json().catch(() => ({}))) as {
      id?: string;
      name?: string;
      message?: string;
    };
    if (!response.ok)
      throw new MailError(
        response.status,
        body.name ?? "unknown_error",
        body.message ?? response.statusText,
      );
    return Boolean(body.id);
  },
};

// Explains a failed send in plain words for the admin's test email.
export function describeMailError(error: unknown, settings: MailSettings) {
  if (!(error instanceof MailError))
    return "Couldn't reach Resend. Check the server's internet connection and try again.";
  const said = ` Resend said: “${error.message.slice(0, 200)}”`;
  if (/not verified/i.test(error.message))
    return `The domain of ${settings.from} isn't verified in Resend. Verify it at resend.com/domains, or change "Send from" to an address on a verified domain.${said}`;
  if (/testing emails/i.test(error.message))
    return `Resend is in testing mode: verify your domain at resend.com/domains so it can send to ${site.email}.${said}`;
  if (
    error.status === 401 ||
    /api key/i.test(error.message) ||
    error.code.endsWith("api_key")
  )
    return `Resend rejected the API key. Check it in the Resend dashboard (API Keys) and save it again.${said}`;
  if (error.status === 429)
    return `Resend's sending limit was reached. Wait a moment and try again.${said}`;
  return `The email couldn't be sent.${said}`;
}
