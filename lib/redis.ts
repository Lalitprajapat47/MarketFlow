import IORedis from "ioredis";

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
  return new IORedis(url, { maxRetriesPerRequest: null });
}

export const redisConnection = globalForRedis.redis ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redisConnection;
}
