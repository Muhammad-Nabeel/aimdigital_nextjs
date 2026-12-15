import { withinFormLimit } from "@/lib/form-limit";
import { mailer, mailSettings } from "@/lib/mailer";
import {
  demoChoices,
  demoLinkEmail,
  demoLinkMessage,
  demoLinkSchema,
} from "@/lib/demo-link";

const failed = () =>
  Response.json(
    {
      error: `We couldn’t send your request. Please try again or email ${demoLinkEmail} directly.`,
    },
    { status: 503 },
  );

// Emails the request to our team, who reply with the demo link. Same checks as /api/quote.
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json(
      { error: "Please submit the form from our website." },
      { status: 403 },
    );
  }
  let raw: unknown;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 2000) {
      return Response.json(
        { error: "Please check your email address." },
        { status: 413 },
      );
    }
    raw = JSON.parse(body);
  } catch {
    return Response.json(
      { error: "Please check your email address." },
      { status: 400 },
    );
  }
  const result = demoLinkSchema.safeParse(raw);
  if (!result.success) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  const demo = result.data;
  if (demo.website) {
    return Response.json(
      { error: "We couldn’t accept this request. Please email us directly." },
      { status: 400 },
    );
  }
  if (!(await withinFormLimit("demo-link", request))) {
    return Response.json(
      {
        error: `You’ve sent several requests in the last hour. Please try again later or email ${demoLinkEmail} directly.`,
      },
      { status: 429 },
    );
  }
  const settings = await mailSettings();
  if (!settings) return failed();

  try {
    const sent = await mailer.send(settings, {
      to: demoLinkEmail,
      replyTo: demo.email,
      subject: `Demo link request: ${demoChoices[demo.product]} — ${demo.email}`,
      text: demoLinkMessage(demo),
      // A retried submission keeps its request ID, so Resend sends it only once.
      idempotencyKey: `demo-${demo.requestId}`,
    });
    if (!sent) return failed();
    return Response.json({ success: true });
  } catch {
    return failed();
  }
}
