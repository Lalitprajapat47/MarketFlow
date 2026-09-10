import { Queue } from "bullmq";
import { redisConnection } from "./redis";

export type CampaignJobData = { campaignId: string };

export const CAMPAIGN_QUEUE_NAME = "campaign-generation";

// A single shared Queue instance used by server actions / API routes
// to *enqueue* jobs. The actual processing happens in workers/campaign-worker.ts,
// which runs as a separate process — see the "Running the worker" section
// in the README.
export const campaignQueue = new Queue<CampaignJobData>(CAMPAIGN_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 3600 }, // keep completed jobs for 1 hour
    removeOnFail: { age: 24 * 3600 }, // keep failed jobs for 1 day, for debugging
  },
});

export function campaignEventsChannel(campaignId: string) {
  return `campaign-events:${campaignId}`;
}

// A second queue, used only to drive a repeating "check for due posts"
// job — see workers/publishing-worker.ts.
export const PUBLISHING_QUEUE_NAME = "post-publishing";

export const publishingQueue = new Queue(PUBLISHING_QUEUE_NAME, {
  connection: redisConnection,
});
