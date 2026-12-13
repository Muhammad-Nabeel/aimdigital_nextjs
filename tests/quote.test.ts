import { test } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/quote/route";
import { mailer, type Mail, type MailSettings } from "../lib/mailer";
import { quoteServices } from "../lib/quote";

const valid = {
  name: "Test Client",
  email: "client@example.com",
  company: "Example Ltd",
  phone: "",
  service: quoteServices[0],
  budget: "Not sure yet",
  timeline: "Within 1 month",
  details: "We need a new website with online booking.",
  website: "",
  requestId: "c3c5f620-8a52-4fa2-807a-b38864cd74a0",
};
const request = (body: unknown = valid, origin = "https://example.com") =>
  new Request("https://example.com/api/quote", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const smtpKeys = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "CONTACT_FROM_EMAIL",
] as const;

test("quote submissions validate requests and only confirm accepted email", async () => {
  const oldEnv = smtpKeys.map((key) => process.env[key]);
  const originalSend = mailer.send;
  let sent = 0;
  let accepted = true;
  let lastSettings: MailSettings | undefined;
  mailer.send = async (settings: MailSettings, mail: Mail) => {
    sent++;
    lastSettings = settings;
    assert.equal(mail.to, "support@aimdigitallimited.co.uk");
    assert.equal(mail.replyTo, valid.email);
    assert.equal(
      mail.subject,
      `Quote request: ${valid.service} — ${valid.name}`,
    );
    assert.ok(mail.text.includes(valid.details));
    assert.ok(mail.text.includes(valid.budget));
    assert.ok(mail.text.includes(valid.timeline));
    assert.ok(mail.text.includes(valid.company));
    assert.equal(
      mail.messageId,
      `<quote-${valid.requestId}@aimdigitallimited.co.uk>`,
    );
    return accepted;
  };
  try {
    for (const key of smtpKeys) delete process.env[key];
    assert.equal((await POST(request())).status, 503);
    process.env.SMTP_USER = "support@aimdigitallimited.co.uk";
    assert.equal((await POST(request())).status, 503);
    assert.equal(sent, 0);
    process.env.SMTP_PASSWORD = "app-password";
    assert.equal(
      (await POST(request(valid, "https://other.example"))).status,
      403,
    );
    for (const invalid of [
      { ...valid, email: "invalid" },
      { ...valid, name: "" },
      { ...valid, name: "Injected\r\nHeader" },
      { ...valid, details: "short" },
      { ...valid, details: "a".repeat(5001) },
      { ...valid, service: "Unknown service" },
      { ...valid, budget: "" },
      { ...valid, timeline: "" },
      { ...valid, website: "spam" },
    ])
      assert.equal((await POST(request(invalid))).status, 400);
    assert.equal(
      (await POST(request({ ...valid, details: "a".repeat(20001) }))).status,
      413,
    );
    assert.equal(sent, 0);
    const ok = await POST(request());
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { success: true });
    assert.deepEqual(lastSettings, {
      host: "smtppro.zoho.com",
      port: 465,
      user: "support@aimdigitallimited.co.uk",
      pass: "app-password",
      from: "support@aimdigitallimited.co.uk",
    });
    process.env.SMTP_HOST = "smtp.zoho.com";
    process.env.SMTP_PORT = "587";
    process.env.CONTACT_FROM_EMAIL = "hello@aimdigitallimited.co.uk";
    assert.equal((await POST(request())).status, 200);
    assert.equal(lastSettings?.host, "smtp.zoho.com");
    assert.equal(lastSettings?.port, 587);
    assert.equal(lastSettings?.from, "hello@aimdigitallimited.co.uk");
    accepted = false;
    assert.equal((await POST(request())).status, 503);
    mailer.send = async () => {
      throw new Error("Connection failed");
    };
    assert.equal((await POST(request())).status, 503);
  } finally {
    mailer.send = originalSend;
    smtpKeys.forEach((key, index) => {
      if (oldEnv[index] === undefined) delete process.env[key];
      else process.env[key] = oldEnv[index];
    });
  }
});
