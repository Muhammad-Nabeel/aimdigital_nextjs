import "server-only";
import { getDatabase } from "@/lib/db";

export async function takeAttempt(bucket: string, limit: number, windowMs = 15 * 60 * 1000) {
  const now = new Date();
  const resetsAt = new Date(now.getTime() + windowMs);
  // One upsert keeps concurrent attempts from racing past the limit.
  const [row] = await getDatabase().$queryRaw<{ attempts: number }[]>`
    INSERT INTO admin_rate_limits (bucket, attempts, resets_at) VALUES (${bucket}, 1, ${resetsAt})
    ON CONFLICT (bucket) DO UPDATE SET
    attempts = CASE WHEN admin_rate_limits.resets_at <= ${now} THEN 1 ELSE admin_rate_limits.attempts + 1 END,
    resets_at = CASE WHEN admin_rate_limits.resets_at <= ${now} THEN ${resetsAt} ELSE admin_rate_limits.resets_at END
    RETURNING attempts`;
  return row.attempts <= limit;
}
