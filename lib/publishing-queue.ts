
import { Queue } from "bullmq";
import { redisConnection } from "./redis";
import { PUBLISHING_QUEUE_NAME } from "./queue-constants";

export const publishingQueue = new Queue(
  PUBLISHING_QUEUE_NAME,
  {
    connection: redisConnection,
  }
);
