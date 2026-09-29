import { redisConnection } from "./redis";

// A simple fixed-window rate limiter backed by the same Redis instance
// already used for the job queue — no extra service or env vars needed.
// Good enough for auth endpoints on a project this size; a
// high-traffic production app would reach for a sliding-window
// algorithm (e.g. @upstash/ratelimit) instead.
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const redisKey = `ratelimit:${key}`;
  const count = await redisConnection.incr(redisKey);

  if (count === 1) {
    await redisConnection.expire(redisKey, windowSeconds);
  }

  return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return "unknown";
}
