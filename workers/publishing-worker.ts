
// Standalone worker that publishes scheduled posts when they come due.
//
// The database is the source of truth for schedule state.
// BullMQ runs a repeatable scan every minute.
//
// Run alongside the campaign worker:
// npm run publisher

import "dotenv/config";

import { Worker } from "bullmq";
import IORedis from "ioredis";

import { prisma } from "../lib/prisma";

import { PUBLISHING_QUEUE_NAME } from "../lib/queue-constants";
import { getPublishingQueue } from "../lib/publishing-queue";
import { getRedisConnection } from "../lib/redis";

import { publishToLinkedIn } from "../lib/publishing/linkedin";
import { publishToX } from "../lib/publishing/x";
import { publishToWordPress } from "../lib/publishing/wordpress";
import { publishToInstagram } from "../lib/publishing/instagram";

import { logger } from "../lib/logger";

// Redis configuration is required when the worker actually starts.
const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL is not set.");
}

// Dedicated connection for the BullMQ Worker.
const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
});

const MAX_ATTEMPTS = 3;

const RETRY_DELAYS = [
  60 * 1000,
  5 * 60 * 1000,
];

const STALE_PROCESSING_MS = 15 * 60 * 1000;

// Scheduler queue is initialized only when main() starts.
// This avoids creating Redis connections during module evaluation.
let publishingQueue: ReturnType<typeof getPublishingQueue> | undefined;

async function recoverStuckPosts() {
  const staleBefore = new Date(
    Date.now() - STALE_PROCESSING_MS
  );

  const result = await prisma.scheduledPost.updateMany({
    where: {
      status: "PROCESSING",
      processingStartedAt: {
        lt: staleBefore,
      },
    },
    data: {
      status: "PENDING",
      processingStartedAt: null,
      nextAttemptAt: new Date(),
      lastError:
        "Worker interrupted while processing. Retrying.",
    },
  });

  if (result.count > 0) {
    logger.warn("Recovered stuck scheduled posts", {
      count: result.count,
    });
  }
}

async function publishPost(postId: string) {
  const now = new Date();

  // Atomically claim the post so another worker
  // cannot process the same PENDING post.
  const claim = await prisma.scheduledPost.updateMany({
    where: {
      id: postId,
      status: "PENDING",
      scheduledAt: {
        lte: now,
      },
      OR: [
        { nextAttemptAt: null },
        { nextAttemptAt: { lte: now } },
      ],
    },
    data: {
      status: "PROCESSING",
      attempts: {
        increment: 1,
      },
      processingStartedAt: now,
      nextAttemptAt: null,
      lastError: null,
    },
  });

  if (claim.count !== 1) {
    return;
  }

  try {
    const post = await prisma.scheduledPost.findUnique({
      where: {
        id: postId,
      },
      include: {
        campaign: {
          include: {
            content: true,
            user: {
              include: {
                socialAccounts: true,
              },
            },
          },
        },
      },
    });

    if (!post) {
      throw new Error("Scheduled post not found.");
    }

    const account =
      post.campaign.user.socialAccounts.find(
        (item) => item.platform === post.platform
      );

    if (!account) {
      throw new Error(
        `No connected ${post.platform} account found.`
      );
    }

    const imageUrl =
      post.campaign.content?.generatedImageUrl ||
      post.campaign.imageUrl ||
      null;

    // LinkedIn publishing
    if (post.platform === "LINKEDIN") {
      await publishToLinkedIn(
        account,
        post.content,
        imageUrl
      );
    }

    // X publishing
    else if (post.platform === "X") {
      await publishToX(
        account,
        post.content,
        imageUrl
      );
    }

    // Instagram publishing
    else if (post.platform === "INSTAGRAM") {
      if (!imageUrl) {
        throw new Error(
          "Instagram publishing requires a campaign image."
        );
      }

      await publishToInstagram(
        account,
        post.content,
        imageUrl
      );
    }

    // WordPress publishing
    else if (post.platform === "WORDPRESS") {
      const title =
        post.campaign.content?.seoTitle ||
        post.campaign.productName;

      await publishToWordPress(
        account,
        title,
        post.content
      );
    }

    // Unsupported platform
    else {
      throw new Error(
        `Unsupported publishing platform: ${post.platform}`
      );
    }

    // Mark post as published
    await prisma.scheduledPost.update({
      where: {
        id: postId,
      },
      data: {
        status: "PUBLISHED",
        processingStartedAt: null,
        nextAttemptAt: null,
        lastError: null,
      },
    });

    logger.info(
      "Scheduled post published successfully",
      {
        postId,
        platform: post.platform,
        attempt: post.attempts,
      }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : String(error);

    const currentPost =
      await prisma.scheduledPost.findUnique({
        where: {
          id: postId,
        },
        select: {
          attempts: true,
        },
      });

    const attempts =
      currentPost?.attempts ?? MAX_ATTEMPTS;

    const permanentlyFailed =
      attempts >= MAX_ATTEMPTS;

    const retryDelay =
      RETRY_DELAYS[attempts - 1] ??
      RETRY_DELAYS[1];

    const nextAttemptAt = permanentlyFailed
      ? null
      : new Date(Date.now() + retryDelay);

    await prisma.scheduledPost.update({
      where: {
        id: postId,
      },
      data: {
        status: permanentlyFailed
          ? "FAILED"
          : "PENDING",
        processingStartedAt: null,
        nextAttemptAt,
        lastError: message.slice(0, 1000),
      },
    });

    logger.error(
      "Scheduled post publishing failed",
      {
        postId,
        attempts,
        maxAttempts: MAX_ATTEMPTS,
        nextAttemptAt:
          nextAttemptAt?.toISOString() ?? null,
        permanentlyFailed,
        error: message,
      }
    );
  }
}

async function publishDuePosts() {
  await recoverStuckPosts();

  const now = new Date();

  const duePosts =
    await prisma.scheduledPost.findMany({
      where: {
        status: "PENDING",
        scheduledAt: {
          lte: now,
        },
        OR: [
          { nextAttemptAt: null },
          { nextAttemptAt: { lte: now } },
        ],
      },
      select: {
        id: true,
      },
      orderBy: {
        scheduledAt: "asc",
      },
      take: 50,
    });

  if (duePosts.length === 0) {
    return;
  }

  logger.info("Found due scheduled posts", {
    count: duePosts.length,
  });

  for (const post of duePosts) {
    await publishPost(post.id);
  }
}

// Dedicated Worker connection starts when this worker process starts.
const worker = new Worker(
  PUBLISHING_QUEUE_NAME,
  async () => {
    await publishDuePosts();
  },
  {
    connection,
    concurrency: 1,
  }
);

worker.on("completed", (job) => {
  logger.info("Publishing scan completed", {
    jobId: job.id,
  });
});

worker.on("failed", (job, error) => {
  logger.error("Publishing scan job failed", {
    jobId: job?.id,
    error: error.message,
  });
});

// Initialize the scheduler queue only at runtime.
async function main() {
  publishingQueue = getPublishingQueue();

  await publishingQueue.upsertJobScheduler(
    "scan-due-posts",
    {
      every: 60_000,
    },
    {
      name: "scan",
    }
  );

  logger.info(
    "Publishing worker started. Scanning every 60 seconds."
  );
}

main().catch((error) => {
  logger.error("Publishing worker startup failed", {
    error: String(error),
  });

  process.exitCode = 1;
});

// Prevent duplicate shutdown execution.
let shutdownPromise: Promise<void> | undefined;

async function shutdown(signal: string) {
  if (shutdownPromise) {
    return shutdownPromise;
  }

  shutdownPromise = (async () => {
    logger.info("Shutting down publishing worker.", {
      signal,
    });

    const failures: string[] = [];

    // Stop accepting new jobs and wait for active processing.
    try {
      await worker.close();
    } catch (error) {
      failures.push(`Worker close: ${String(error)}`);
    }

    // Close the scheduler queue.
    try {
      await publishingQueue?.close();
    } catch (error) {
      failures.push(`Queue close: ${String(error)}`);
    }

    // Close all remaining connections and the database client.
    const cleanupTasks: Promise<unknown>[] = [
      connection.quit(),
      prisma.$disconnect(),
    ];

    if (publishingQueue) {
      cleanupTasks.push(getRedisConnection().quit());
    }

    const results = await Promise.allSettled(cleanupTasks);

    for (const result of results) {
      if (result.status === "rejected") {
        failures.push(String(result.reason));
      }
    }

    if (failures.length > 0) {
      logger.error("Publishing worker shutdown completed with errors", {
        errors: failures,
      });

      process.exitCode = 1;
      return;
    }

    logger.info("Publishing worker shut down successfully");
  })();

  return shutdownPromise;
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});
