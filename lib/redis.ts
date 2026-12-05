
import IORedis from "ioredis";
import { logger } from "./logger";

// Reuse one Redis connection across requests and development reloads.
const globalForRedis = globalThis as unknown as {
  redis?: IORedis;
};

function createConnection(): IORedis {
  const url = process.env.REDIS_URL;

  if (!url) {
    throw new Error(
      "REDIS_URL is not set. Configure your Redis connection."
    );
  }

  const connection = new IORedis(url, {
    maxRetriesPerRequest: null,
  });

  let lastLoggedAt = 0;

  connection.on("error", (err) => {
    const now = Date.now();

    if (now - lastLoggedAt > 30_000) {
      lastLoggedAt = now;

      logger.error("Redis connection error", {
        error: err.message,
      });
    }
  });

  return connection;
}

// Redis is created only when a runtime operation actually needs it.
export function getRedisConnection(): IORedis {
  const existing = globalForRedis.redis;

  if (existing && existing.status !== "end") {
    return existing;
  }

  const connection = createConnection();
  globalForRedis.redis = connection;

  return connection;
}
