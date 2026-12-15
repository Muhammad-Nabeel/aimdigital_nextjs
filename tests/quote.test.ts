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
const mailKeys = ["RESEND_API_KEY", "RESEND_FROM_EMAIL"] as const;

test("quote submissions validate requests and only confirm accepted email", async () => {
  const oldEnv = mailKeys.map((key) => process.env[key]);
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
    assert.equal(mail.idempotencyKey, `quote-${valid.requestId}`);
    return accepted;
  };
  try {
    for (const key of mailKeys) delete process.env[key];
    assert.equal((await POST(request())).status, 503);
    assert.equal(sent, 0);
    process.env.RESEND_API_KEY = "re_test_key_123456";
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
      apiKey: "re_test_key_123456",
      from: "support@aimdigitallimited.co.uk",
    });
    process.env.RESEND_FROM_EMAIL = "website@aimdigitallimited.co.uk";
    assert.equal((await POST(request())).status, 200);
    assert.equal(lastSettings?.from, "website@aimdigitallimited.co.uk");
    accepted = false;
    assert.equal((await POST(request())).status, 503);
    mailer.send = async () => {
      throw new Error("Connection failed");
    };
    assert.equal((await POST(request())).status, 503);
  } finally {
    mailer.send = originalSend;
    mailKeys.forEach((key, index) => {
      if (oldEnv[index] === undefined) delete process.env[key];
      else process.env[key] = oldEnv[index];
    });
  }
});
