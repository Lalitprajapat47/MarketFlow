// Standalone worker process for campaign content generation.
//
// This is intentionally NOT part of the Next.js server — it runs as its
// own long-lived Node process, exactly like the "Worker" box in the
// project's architecture diagram. Run it alongside `npm run dev`:
//
//   npm run worker
//
// In production (Phase 7) this becomes its own Docker container.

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
import { CAMPAIGN_QUEUE_NAME, campaignEventsChannel, type CampaignJobData } from "../lib/queue";

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  throw new Error("REDIS_URL is not set. Add it to .env before starting the worker.");
}

// BullMQ needs its own connection with this option set.
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

// A second, plain connection used only for publishing SSE progress events.
const publisher = new IORedis(redisUrl);

function publish(campaignId: string, event: Record<string, unknown>) {
  publisher.publish(campaignEventsChannel(campaignId), JSON.stringify(event));
}

async function processJob(job: Job<CampaignJobData>) {
  const { campaignId, imageOnly } = job.data;

  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "GENERATING" },
  });
  publish(campaignId, { step: "analyzing", label: "Analyzing the product…" });

  try {
    // Step 1: Product analysis — everything downstream depends on this.
    // Re-run even for image-only regeneration since the image prompt
    // needs the selling points — one cheap text call, far cheaper than
    // redoing the blog and social copy too.
    const analysis = await analyzeProduct(campaign);

    if (imageOnly) {
      publish(campaignId, { step: "generating", label: "Regenerating banner image…" });

      const image = await generateBannerImage(campaign, analysis);
      publish(campaignId, { step: "uploading", label: "Uploading banner image…" });
      const generatedImageUrl = await uploadBase64Image(image.base64, image.mimeType);

      await prisma.campaignContent.update({
        where: { campaignId },
        data: { generatedImageUrl },
      });

      await prisma.campaign.update({
        where: { id: campaignId },
        data: { status: "READY" },
      });
      publish(campaignId, { step: "done", label: "Image updated!" });
      return;
    }

    publish(campaignId, {
      step: "generating",
      label: "Writing blog, social copy & banner image…",
    });

    // Steps 2-4: blog, social copy and banner image all run in parallel,
    // each fed by the same analysis. allSettled so one failure (usually
    // the image, which is more failure-prone) doesn't sink the others.
    const [blogResult, socialResult, imageResult] = await Promise.allSettled([
      generateBlog(campaign, analysis),
      generateSocial(campaign, analysis),
      generateBannerImage(campaign, analysis),
    ]);

    if (blogResult.status === "rejected") throw blogResult.reason;
    if (socialResult.status === "rejected") throw socialResult.reason;

    const blog = blogResult.value;
    const social = socialResult.value;

    let generatedImageUrl: string | null = null;
    if (imageResult.status === "fulfilled") {
      publish(campaignId, { step: "uploading", label: "Uploading banner image…" });
      try {
        generatedImageUrl = await uploadBase64Image(
          imageResult.value.base64,
          imageResult.value.mimeType
        );
      } catch (uploadErr) {
        logger.error("Image upload failed", { campaignId, error: String(uploadErr) });
      }
    } else {
      logger.error("Banner image generation failed", { campaignId, error: String(imageResult.reason) });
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
    publish(campaignId, { step: "done", label: "Campaign ready!" });
  } catch (err) {
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: "FAILED" },
    });
    const message = err instanceof Error ? err.message : "Generation failed";
    publish(campaignId, { step: "failed", label: message });
    throw err;
  }
}

const worker = new Worker<CampaignJobData>(CAMPAIGN_QUEUE_NAME, processJob, {
  connection,
  concurrency: 2,
});

worker.on("completed", (job) => {
  logger.info("Campaign generation completed", { campaignId: job.data.campaignId });
});

worker.on("failed", (job, err) => {
  logger.error("Campaign generation failed", { campaignId: job?.data.campaignId, error: err.message });
});

logger.info("Campaign worker listening", { queue: CAMPAIGN_QUEUE_NAME });