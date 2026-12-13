import { createTransport } from "nodemailer";

// Website email is sent through the company's Zoho Mail mailbox over SMTP.
// Zoho only accepts a From address that is the signed-in mailbox or one of its aliases.
export function mailSettings() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;
  if (!user || !pass) return null;
  return {
    host: process.env.SMTP_HOST?.trim() || "smtppro.zoho.com",
    port: Number(process.env.SMTP_PORT || 465),
    user,
    pass,
    from: process.env.CONTACT_FROM_EMAIL?.trim() || user,
  };
}

export type MailSettings = NonNullable<ReturnType<typeof mailSettings>>;

export type Mail = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  messageId: string;
};

// An object so tests can replace send without opening a connection.
export const mailer = {
  async send(settings: MailSettings, mail: Mail) {
    const transport = createTransport({
      host: settings.host,
      port: settings.port,
      // 465 is SSL from the start; 587 upgrades with STARTTLS and must not fall back to plain text.
      secure: settings.port === 465,
      requireTLS: settings.port !== 465,
      auth: { user: settings.user, pass: settings.pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    });
    const sent = await transport.sendMail({
      from: { name: "AIM Digital website", address: settings.from },
      ...mail,
    });
    return sent.accepted.length > 0 && sent.rejected.length === 0;
  },
};
