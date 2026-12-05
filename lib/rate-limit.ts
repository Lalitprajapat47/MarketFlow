
import { getRedisConnection } from "./redis";
import { logger } from "./logger";

const REDIS_TIMEOUT_MS = 1500;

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

    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
    };
  } catch (err) {
    logger.warn("Rate limiter unavailable, allowing request", {
      key,
      error: err instanceof Error ? err.message : String(err),
    });

    return {
      allowed: true,
      remaining: limit,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function incrementCounter(
  redisKey: string,
  windowSeconds: number
): Promise<number> {
  const redis = getRedisConnection();

  const count = await redis.incr(redisKey);

  if (count === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  return count;
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return "unknown";
}
