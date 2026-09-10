// Standalone worker that publishes scheduled posts when they come due.
//
// Rather than scheduling one BullMQ job per post (which gets messy to
// cancel/reschedule), this uses a single repeatable "scan" job that
// runs every minute and asks the database directly which posts are due
// — the database is already the source of truth for schedule state
// (see the ScheduledPost model), so BullMQ's job here is just the
// clock, not the data store.
//
// Run alongside the campaign worker:
//   npm run publisher

import "dotenv/config";
import { Worker } from "bullmq";
import IORedis from "ioredis";
import { prisma } from "../lib/prisma";
import { PUBLISHING_QUEUE_NAME, publishingQueue } from "../lib/queue";
import { publishToLinkedIn } from "../lib/publishing/linkedin";
import { publishToX } from "../lib/publishing/x";
import { publishToWordPress } from "../lib/publishing/wordpress";

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  throw new Error("REDIS_URL is not set. Add it to .env before starting the worker.");
}

const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

async function publishDuePosts() {
  const duePosts = await prisma.scheduledPost.findMany({
    where: { status: "PENDING", scheduledAt: { lte: new Date() } },
    include: {
      campaign: {
        include: {
          content: true,
          user: { include: { socialAccounts: true } },
        },
      },
    },
  });

  for (const post of duePosts) {
    const account = post.campaign.user.socialAccounts.find(
      (a: { platform: string }) => a.platform === post.platform
    );

    if (!account) {
      console.error(
        `[publisher] no ${post.platform} account connected for post ${post.id}`
      );
      await prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: "FAILED" },
      });
      continue;
    }

    try {
      if (post.platform === "LINKEDIN") {
        await publishToLinkedIn(account, post.content);
      } else if (post.platform === "X") {
        await publishToX(account, post.content);
      } else if (post.platform === "WORDPRESS") {
        const title = post.campaign.content?.seoTitle || post.campaign.productName;
        await publishToWordPress(account, title, post.content);
      }

      await prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: "PUBLISHED" },
      });
      console.log(`[publisher] published post ${post.id} to ${post.platform}`);
    } catch (err) {
      console.error(`[publisher] failed to publish post ${post.id}:`, err);
      await prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: "FAILED" },
      });
    }
  }
}

const worker = new Worker(
  PUBLISHING_QUEUE_NAME,
  async () => {
    await publishDuePosts();
  },
  { connection }
);

worker.on("failed", (job, err) => {
  console.error("[publisher] scan job failed:", err.message);
});

async function main() {
  // Ensure the repeatable "scan every minute" job exists. Using
  // upsertJobScheduler with a fixed id keeps this idempotent —
  // restarting the worker won't create duplicate schedulers.
  await publishingQueue.upsertJobScheduler(
    "scan-due-posts",
    { every: 60_000 },
    { name: "scan" }
  );
  console.log("[publisher] scanning for due posts every 60s…");
}

main();
