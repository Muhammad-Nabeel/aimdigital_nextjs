import { test } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/demo-link/route";
import {
  describeMailError,
  MailError,
  mailer,
  mailSettings,
  type Mail,
  type MailSettings,
} from "../lib/mailer";
import { mailSettingsInputSchema } from "../lib/mail-settings";
import { formLimit } from "../lib/form-limit";

// No database in tests: every request is within the limit unless a test says otherwise.
formLimit.take = async () => true;

const valid = {
  email: "agent@example.com",
  product: "travel-crm",
  website: "",
  requestId: "5d1f7a3e-2b4c-4d6e-8f90-1a2b3c4d5e6f",
};
const request = (body: unknown = valid, origin = "https://example.com") =>
  new Request("https://example.com/api/demo-link", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const mailKeys = ["RESEND_API_KEY", "RESEND_FROM_EMAIL"] as const;

test("demo link requests go to our team only, never to the visitor", async () => {
  const oldEnv = mailKeys.map((key) => process.env[key]);
  const originalSend = mailer.send;
  const sent: Mail[] = [];
  let accepted = true;
  mailer.send = async (_settings: MailSettings, mail: Mail) => {
    sent.push(mail);
    return accepted;
  };
  try {
    for (const key of mailKeys) delete process.env[key];
    assert.equal((await POST(request())).status, 503);
    process.env.RESEND_API_KEY = "re_test_key_123456";
    assert.equal(
      (await POST(request(valid, "https://other.example"))).status,
      403,
    );
    for (const invalid of [
      { ...valid, email: "invalid" },
      { ...valid, email: "" },
      { ...valid, product: "travel-chatbot" },
      { ...valid, product: "unknown" },
      { ...valid, requestId: "not-a-uuid" },
      { ...valid, website: "spam" },
    ])
      assert.equal((await POST(request(invalid))).status, 400);
    assert.equal(
      (await POST(request({ ...valid, email: "a".repeat(3000) }))).status,
      413,
    );
    assert.equal(sent.length, 0);

    const ok = await POST(request({ ...valid, product: "both" }));
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { success: true });
    assert.equal(sent.length, 1);
    const [mail] = sent;
    assert.equal(mail.to, "support@aimdigitallimited.co.uk");
    assert.equal(mail.replyTo, valid.email);
    assert.equal(
      mail.subject,
      `Demo link request: Travel CRM and Travel Website — ${valid.email}`,
    );
    assert.ok(mail.text.includes(`Email: ${valid.email}`));
    assert.equal(mail.idempotencyKey, `demo-${valid.requestId}`);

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

test("demo link requests over the hourly limit get a 429 and send nothing", async () => {
  const originalTake = formLimit.take;
  const originalSend = mailer.send;
  const buckets: string[] = [];
  let sent = 0;
  formLimit.take = async (bucket) => {
    buckets.push(bucket);
    return false;
  };
  mailer.send = async () => {
    sent++;
    return true;
  };
  try {
    const response = await POST(
      new Request("https://example.com/api/demo-link", {
        method: "POST",
        headers: {
          origin: "https://example.com",
          "x-forwarded-for": "198.51.100.9, 10.0.0.1",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(valid),
      }),
    );
    assert.equal(response.status, 429);
    assert.equal(sent, 0);
    // Counted separately from the quote form, by the visitor's own address.
    assert.deepEqual(buckets, ["form:demo-link:198.51.100.9"]);
  } finally {
    formLimit.take = originalTake;
    mailer.send = originalSend;
  }
});

const saved: MailSettings = {
  apiKey: "re_saved_key_123456",
  from: "website@aimdigitallimited.co.uk",
};

test("email settings saved in the admin win over RESEND_* settings", async () => {
  const oldEnv = mailKeys.map((key) => process.env[key]);
  const originalStored = mailer.stored;
  try {
    process.env.RESEND_API_KEY = "re_env_key_123456";
    delete process.env.RESEND_FROM_EMAIL;
    mailer.stored = async () => saved;
    assert.deepEqual(await mailSettings(), saved);
    mailer.stored = async () => null;
    assert.deepEqual(await mailSettings(), {
      apiKey: "re_env_key_123456",
      from: "support@aimdigitallimited.co.uk",
    });
    // A database problem falls back to RESEND_* instead of losing the request.
    mailer.stored = async () => {
      throw new Error("Database unavailable");
    };
    const originalError = console.error;
    console.error = () => {};
    try {
      assert.equal((await mailSettings())?.apiKey, "re_env_key_123456");
    } finally {
      console.error = originalError;
    }
    delete process.env.RESEND_API_KEY;
    assert.equal(await mailSettings(), null);
  } finally {
    mailer.stored = originalStored;
    mailKeys.forEach((key, index) => {
      if (oldEnv[index] === undefined) delete process.env[key];
      else process.env[key] = oldEnv[index];
    });
  }
});

test("the mailer sends Resend the right request and reports its errors", async () => {
  const originalFetch = globalThis.fetch;
  const calls: { url: string; init: RequestInit }[] = [];
  let reply = () =>
    Response.json({ id: "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794" });
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return reply();
  }) as typeof fetch;
  const mail: Mail = {
    to: "support@aimdigitallimited.co.uk",
    replyTo: "agent@example.com",
    subject: "Demo link request",
    text: "Body",
    idempotencyKey: "demo-1",
  };
  try {
    assert.equal(await mailer.send(saved, mail), true);
    const [{ url, init }] = calls;
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(init.method, "POST");
    const headers = init.headers as Record<string, string>;
    assert.equal(headers.Authorization, "Bearer re_saved_key_123456");
    assert.equal(headers["Idempotency-Key"], "demo-1");
    assert.deepEqual(JSON.parse(init.body as string), {
      from: "AIM Digital website <website@aimdigitallimited.co.uk>",
      to: ["support@aimdigitallimited.co.uk"],
      reply_to: "agent@example.com",
      subject: "Demo link request",
      text: "Body",
    });

    reply = () =>
      Response.json(
        {
          statusCode: 403,
          name: "validation_error",
          message:
            "The aimdigitallimited.co.uk domain is not verified. Please, add and verify your domain.",
        },
        { status: 403 },
      );
    const error = await mailer.send(saved, mail).catch((caught) => caught);
    assert.ok(error instanceof MailError);
    assert.equal(error.status, 403);
    assert.match(describeMailError(error, saved), /isn't verified in Resend/);

    reply = () =>
      Response.json(
        { name: "validation_error", message: "API key is invalid" },
        { status: 401 },
      );
    assert.match(
      describeMailError(
        await mailer.send(saved, mail).catch((caught) => caught),
        saved,
      ),
      /rejected the API key/,
    );
    reply = () => new Response("Too many requests", { status: 429 });
    assert.match(
      describeMailError(
        await mailer.send(saved, mail).catch((caught) => caught),
        saved,
      ),
      /sending limit/,
    );
    assert.match(
      describeMailError(new TypeError("fetch failed"), saved),
      /Couldn't reach Resend/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("admin email settings are validated", () => {
  const input = { apiKey: "", from: "support@aimdigitallimited.co.uk" };
  assert.equal(mailSettingsInputSchema.safeParse(input).success, true); // blank keeps the saved key
  assert.equal(
    mailSettingsInputSchema.safeParse({
      ...input,
      apiKey: "re_AbC123_xyz789",
    }).success,
    true,
  );
  for (const invalid of [
    { apiKey: "sk_live_123456789" },
    { apiKey: "re_short" },
    { apiKey: "re_has spaces in it" },
    { from: "not-an-email" },
    { from: "" },
  ])
    assert.equal(
      mailSettingsInputSchema.safeParse({ ...input, ...invalid }).success,
      false,
      JSON.stringify(invalid),
    );
});
