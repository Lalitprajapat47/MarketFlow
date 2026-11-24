import IORedis from "ioredis";
import { logger } from "./logger";

// Reuse a single Redis connection across hot reloads in development,
// same pattern as lib/prisma.ts.
const globalForRedis = globalThis as unknown as {
  redis: IORedis | undefined;
};

function createConnection() {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error(
      "REDIS_URL is not set. Add it to .env — a free Redis instance is available at https://upstash.com"
    );
  }
  // BullMQ requires this specific option on the connection it's given.
  const connection = new IORedis(url, { maxRetriesPerRequest: null });

  // Without an 'error' listener ioredis prints a raw stack trace on every
  // retry. Log one clear line instead, at most every 30 seconds.
  let lastLoggedAt = 0;
  connection.on("error", (err) => {
    const now = Date.now();
    if (now - lastLoggedAt > 30_000) {
      lastLoggedAt = now;
      logger.error(
        "Redis connection error — check REDIS_URL and that the database still exists",
        { error: err.message }
      );
    }
  });

  return connection;
}

export const redisConnection = globalForRedis.redis ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redisConnection;
}