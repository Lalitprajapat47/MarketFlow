
import { Queue } from "bullmq";
import { getRedisConnection } from "./redis";
import { PUBLISHING_QUEUE_NAME } from "./queue-constants";

let publishingQueue: Queue | undefined;

export function getPublishingQueue(): Queue {
  if (publishingQueue) {
    return publishingQueue;
  }

  publishingQueue = new Queue(
    PUBLISHING_QUEUE_NAME,
    {
      connection: getRedisConnection(),
    }
  );

  return publishingQueue;
}
