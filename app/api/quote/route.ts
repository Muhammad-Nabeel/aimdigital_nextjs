import { withinFormLimit } from "@/lib/form-limit";
import { mailer, mailSettings } from "@/lib/mailer";
import { quoteEmail, quoteMessage, quoteSchema } from "@/lib/quote";

const failed = () =>
  Response.json(
    {
      error: `We couldn’t send your request. Please try again or email ${quoteEmail} directly.`,
    },
    { status: 503 },
  );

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
    if (new TextEncoder().encode(body).length > 20000) {
      return Response.json(
        {
          error:
            "Your request is too long. Please shorten the project description.",
        },
        { status: 413 },
      );
    }
    raw = JSON.parse(body);
  } catch {
    return Response.json(
      { error: "Please check your form details." },
      { status: 400 },
    );
  }
  const result = quoteSchema.safeParse(raw);
  if (!result.success) {
    return Response.json(
      {
        error:
          "Please fill in all required fields with valid details (project description: 10–5,000 characters).",
      },
      { status: 400 },
    );
  }
  const quote = result.data;
  if (quote.website) {
    return Response.json(
      { error: "We couldn’t accept this request. Please email us directly." },
      { status: 400 },
    );
  }
  if (!(await withinFormLimit("quote", request))) {
    return Response.json(
      {
        error: `You’ve sent several requests in the last hour. Please try again later or email ${quoteEmail} directly.`,
      },
      { status: 429 },
    );
  }
  const settings = await mailSettings();
  if (!settings) return failed();

  try {
    const sent = await mailer.send(settings, {
      to: quoteEmail,
      replyTo: quote.email,
      subject: `Quote request: ${quote.service} — ${quote.name}`,
      text: quoteMessage(quote),
      // A retried submission keeps its request ID, so Resend sends it only once.
      idempotencyKey: `quote-${quote.requestId}`,
    });
    if (!sent) return failed();
    return Response.json({ success: true });
  } catch {
    return failed();
  }
}
