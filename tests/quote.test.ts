import { test } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/quote/route";
import { mailer, type Mail, type MailSettings } from "../lib/mailer";
import { quoteServices } from "../lib/quote";
import { formLimit } from "../lib/form-limit";

// No database in tests: every request is within the limit unless a test says otherwise.
formLimit.take = async () => true;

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

test("quote submissions over the hourly limit get a 429 and send nothing", async () => {
  const originalTake = formLimit.take;
  const originalSend = mailer.send;
  const oldKey = process.env.RESEND_API_KEY;
  const buckets: string[] = [];
  let sent = 0;
  formLimit.take = async (bucket, limit, windowMs) => {
    buckets.push(bucket);
    assert.equal(limit, 5);
    assert.equal(windowMs, 60 * 60 * 1000);
    return false;
  };
  mailer.send = async () => {
    sent++;
    return true;
  };
  const fromVisitor = () =>
    new Request("https://example.com/api/quote", {
      method: "POST",
      headers: {
        origin: "https://example.com",
        "x-real-ip": "203.0.113.7",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(valid),
    });
  try {
    process.env.RESEND_API_KEY = "re_test_key_123456";
    const limited = await POST(fromVisitor());
    assert.equal(limited.status, 429);
    assert.match(
      (await limited.json()).error,
      /support@aimdigitallimited\.co\.uk/,
    );
    assert.equal(sent, 0);
    assert.deepEqual(buckets, ["form:quote:203.0.113.7"]);
    // If the limit can't be checked, the enquiry still goes through.
    formLimit.take = async () => {
      throw new Error("Database unavailable");
    };
    assert.equal((await POST(fromVisitor())).status, 200);
    assert.equal(sent, 1);
  } finally {
    formLimit.take = originalTake;
    mailer.send = originalSend;
    if (oldKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = oldKey;
  }
});
