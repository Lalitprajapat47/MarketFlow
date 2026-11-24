import { redisConnection } from "./redis";
import { logger } from "./logger";

// How long we'll wait for Redis before giving up on the rate-limit check.
const REDIS_TIMEOUT_MS = 1500;

// A simple fixed-window rate limiter backed by the same Redis instance
// already used for the job queue — no extra service or env vars needed.
//
// It FAILS OPEN: if Redis is down or slow, the request is allowed instead
// of hanging. Logging in and registering must never depend on Redis being
// reachable — a broken rate limiter should degrade protection, not lock
// every user out of the app.
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const count = await Promise.race([
      incrementCounter(`ratelimit:${key}`, windowSeconds),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Redis did not respond in time")),
          REDIS_TIMEOUT_MS
        );
      }),
    ]);
    return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
  } catch (err) {
    logger.warn("Rate limiter unavailable, allowing request", {
      key,
      error: err instanceof Error ? err.message : String(err),
    });
    return { allowed: true, remaining: limit };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function incrementCounter(redisKey: string, windowSeconds: number) {
  const count = await redisConnection.incr(redisKey);
  if (count === 1) {
    await redisConnection.expire(redisKey, windowSeconds);
  }
  return count;
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return "unknown";
}