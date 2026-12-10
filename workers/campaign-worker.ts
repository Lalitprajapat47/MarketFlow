// Standalone worker process for campaign content generation.

import "dotenv/config";
import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

import { prisma } from "../lib/prisma";

import {
  analyzeProduct,
  generateBlog,
  generateSocial,
  generateBannerImage,
} from "../lib/ai/generate";

import { uploadBase64Image } from "../lib/cloudinary";
import { logger } from "../lib/logger";

import {
  CAMPAIGN_QUEUE_NAME,
  campaignEventsChannel,
  type CampaignJobData,
} from "../lib/queue-constants";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error(
    "REDIS_URL is not set. Add it to the environment before starting the worker."
  );
}

// Dedicated BullMQ connection.
const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
});

// Separate Redis connection for SSE progress events.
const publisher = new IORedis(redisUrl);

async function publish(
  campaignId: string,
  event: Record<string, unknown>
): Promise<void> {
  try {
    await publisher.publish(
      campaignEventsChannel(campaignId),
      JSON.stringify(event)
    );
  } catch (error) {
    logger.error("Failed to publish campaign progress event", {
      campaignId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function processJob(job: Job<CampaignJobData>) {
  const { campaignId, imageOnly } = job.data;

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "GENERATING" },
  });

  await publish(campaignId, {
    step: "analyzing",
    label: "Analyzing the product…",
  });

  let handledImageOnlyFailure = false;

  try {
    // Step 1: Product analysis.
    const analysis = await analyzeProduct(campaign);

    if (imageOnly) {
      await publish(campaignId, {
        step: "generating",
        imageOnly: true,
        label: "Regenerating banner image…",
      });

      try {
        const image = await generateBannerImage(campaign, analysis);

        await publish(campaignId, {
          step: "uploading",
          imageOnly: true,
          label: "Uploading banner image…",
        });

        const generatedImageUrl = await uploadBase64Image(
          image.base64,
          image.mimeType
        );

        await prisma.campaignContent.update({
          where: { campaignId },
          data: { generatedImageUrl },
        });

        await prisma.campaign.update({
          where: { id: campaignId },
          data: { status: "READY" },
        });

        await publish(campaignId, {
          step: "done",
          imageOnly: true,
          label: "Banner image updated!",
          generatedImageUrl,
        });

        return;
      } catch (imageErr) {
        handledImageOnlyFailure = true;

        const errMessage =
          imageErr instanceof Error ? imageErr.message : String(imageErr);

        logger.error("Image-only regeneration failed", {
          campaignId,
          error: errMessage,
        });

        // Do not mark an existing READY campaign as FAILED when optional image regeneration fails.
        const existingContent = await prisma.campaignContent.findUnique({
          where: { campaignId },
          select: { id: true },
        });

        await prisma.campaign.update({
          where: { id: campaignId },
          data: { status: existingContent ? "READY" : "FAILED" },
        });

        await publish(campaignId, {
          step: "failed",
          imageOnly: true,
          label:
            "Banner image could not be regenerated right now. Your existing campaign content was kept.",
        });

        throw imageErr;
      }
    }

    await publish(campaignId, {
      step: "generating",
      imageOnly: false,
      label: "Writing blog, social copy & banner image…",
    });

    // Generate blog, social copy and image in parallel.
    const [blogResult, socialResult, imageResult] = await Promise.allSettled([
      generateBlog(campaign, analysis),
      generateSocial(campaign, analysis),
      generateBannerImage(campaign, analysis),
    ]);

    if (blogResult.status === "rejected") {
      throw blogResult.reason;
    }

    if (socialResult.status === "rejected") {
      throw socialResult.reason;
    }

    const blog = blogResult.value;
    const social = socialResult.value;

    let generatedImageUrl: string | null = null;
    let bannerWarning: string | null = null;

    if (imageResult.status === "fulfilled") {
      await publish(campaignId, {
        step: "uploading",
        imageOnly: false,
        label: "Uploading banner image…",
      });

      try {
        generatedImageUrl = await uploadBase64Image(
          imageResult.value.base64,
          imageResult.value.mimeType
        );
      } catch (uploadErr) {
        logger.error("Image upload failed", {
          campaignId,
          error:
            uploadErr instanceof Error ? uploadErr.message : String(uploadErr),
        });
        bannerWarning =
          'Campaign copy is ready, but uploading the banner image failed. You can retry with "Regenerate image only".';
      }
    } else {
      logger.error("Banner image generation failed", {
        campaignId,
        error:
          imageResult.reason instanceof Error
            ? imageResult.reason.message
            : String(imageResult.reason),
      });
      bannerWarning =
        'Campaign copy is ready, but the marketing banner could not be generated right now. You can retry with "Regenerate image only".';
    }

    await prisma.campaignContent.upsert({
      where: { campaignId },
      create: {
        campaignId,
        seoTitle: blog.seoTitle,
        metaDescription: blog.metaDescription,
        blogMarkdown: blog.blogMarkdown,
        xPost: social.xPost,
        linkedinPost: social.linkedinPost,
        instagramCaption: social.instagramCaption,
        hashtags: social.hashtags,
        generatedImageUrl,
      },
      update: {
        seoTitle: blog.seoTitle,
        metaDescription: blog.metaDescription,
        blogMarkdown: blog.blogMarkdown,
        xPost: social.xPost,
        linkedinPost: social.linkedinPost,
        instagramCaption: social.instagramCaption,
        hashtags: social.hashtags,
        ...(generatedImageUrl ? { generatedImageUrl } : {}),
      },
    });

    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: "READY" },
    });

    // Publish terminal completion event strictly AFTER DB persistence succeeds.
    await publish(campaignId, {
      step: "done",
      imageOnly: false,
      label: bannerWarning
        ? "Campaign ready (banner unavailable)"
        : "Campaign ready!",
      ...(bannerWarning ? { warning: bannerWarning } : {}),
    });
  } catch (err) {
    if (!handledImageOnlyFailure) {
      await prisma.campaign.update({
        where: { id: campaignId },
        data: { status: "FAILED" },
      });

      const message =
        err instanceof Error ? err.message : "Generation failed";

      await publish(campaignId, {
        step: "failed",
        imageOnly: false,
        label: message,
      });
    }

    throw err;
  }
}

const worker = new Worker<CampaignJobData>(CAMPAIGN_QUEUE_NAME, processJob, {
  connection,
  concurrency: 2,
});

worker.on("completed", (job) => {
  logger.info("Campaign generation completed", {
    campaignId: job.data.campaignId,
  });
});

worker.on("failed", (job, err) => {
  logger.error("Campaign generation failed", {
    campaignId: job?.data.campaignId,
    error: err.message,
  });
});

logger.info("Campaign worker listening", {
  queue: CAMPAIGN_QUEUE_NAME,
});

// Graceful shutdown for Railway / production deployments.
let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info("Shutting down campaign worker", { signal });

  const results = await Promise.allSettled([worker.close()]);

  const cleanupResults = await Promise.allSettled([
    publisher.quit(),
    connection.quit(),
    prisma.$disconnect(),
  ]);

  const failures = [...results, ...cleanupResults].filter(
    (result) => result.status === "rejected"
  );

  if (failures.length > 0) {
    logger.error("Campaign worker shutdown completed with errors", {
      errors: failures.map((result) =>
        result.status === "rejected" ? String(result.reason) : ""
      ),
    });

    process.exitCode = 1;
    return;
  }

  logger.info("Campaign worker shut down successfully");
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});