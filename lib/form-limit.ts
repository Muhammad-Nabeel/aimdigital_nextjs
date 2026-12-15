import "server-only";
import { takeAttempt } from "@/lib/rate-limit";

// An object so tests can replace take without a database.
export const formLimit = { take: takeAttempt };

// Each visitor can send a form 5 times an hour. The count lives in the
// database (the admin login limiter's table), so it holds across serverless
// instances, unlike an in-memory counter.
export async function withinFormLimit(form: string, request: Request) {
  // Vercel sets x-real-ip to the visitor's address; a client can't override it there.
  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown";
  try {
    return await formLimit.take(`form:${form}:${ip}`, 5, 60 * 60 * 1000);
  } catch (error) {
    // A database outage shouldn't lose a genuine enquiry.
    console.error(
      "Checking the form rate limit failed; allowing the request.",
      error,
    );
    return true;
  }
}
