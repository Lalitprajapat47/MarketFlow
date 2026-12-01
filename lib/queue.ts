
import { Queue } from "bullmq";
import { redisConnection } from "./redis";

import {
  CAMPAIGN_QUEUE_NAME,
  type CampaignJobData,
} from "./queue-constants";

export {
  CAMPAIGN_QUEUE_NAME,
  PUBLISHING_QUEUE_NAME,
  campaignEventsChannel,
} from "./queue-constants";

export type { CampaignJobData } from "./queue-constants";

export const campaignQueue = new Queue<CampaignJobData>(
  CAMPAIGN_QUEUE_NAME,
  {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 2,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
      removeOnComplete: {
        age: 3600,
      },
      removeOnFail: {
        age: 24 * 3600,
      },
    },
  }
);

export { publishingQueue } from "./publishing-queue";
