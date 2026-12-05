
import { Queue } from "bullmq";
import { getRedisConnection } from "./redis";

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

let campaignQueue: Queue<CampaignJobData> | undefined;

export function getCampaignQueue(): Queue<CampaignJobData> {
  if (campaignQueue) {
    return campaignQueue;
  }

  campaignQueue = new Queue<CampaignJobData>(
    CAMPAIGN_QUEUE_NAME,
    {
      connection: getRedisConnection(),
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

  return campaignQueue;
}
