"use server";

import { revalidatePath } from "next/cache";
import { getCampaignQueue } from "@/lib/queue";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export type QueueGenerationResult =
  | { ok: true; status: "QUEUED" }
  | { ok: false; alreadyRunning?: boolean; error: string };

export async function generateCampaignContent(
  campaignId: string
): Promise<QueueGenerationResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, userId: true, status: true },
  });

  if (!campaign || campaign.userId !== session.sub) {
    return { ok: false, error: "Campaign not found" };
  }

  // Atomically guard against duplicate concurrent generation requests.
  const claimed = await prisma.campaign.updateMany({
    where: {
      id: campaignId,
      userId: session.sub,
      status: { notIn: ["QUEUED", "GENERATING"] },
    },
    data: { status: "QUEUED" },
  });

  if (claimed.count === 0) {
    return {
      ok: false,
      alreadyRunning: true,
      error: "Campaign generation is already in progress.",
    };
  }

  try {
    await getCampaignQueue().add("generate", { campaignId });
  } catch (err) {
    // Revert status if BullMQ could not accept the job.
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: campaign.status },
    });
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to queue generation job.",
    };
  }

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");

  return { ok: true, status: "QUEUED" };
}

export async function regenerateCampaignImage(
  campaignId: string
): Promise<QueueGenerationResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      userId: true,
      status: true,
      content: { select: { id: true } },
    },
  });

  if (!campaign || campaign.userId !== session.sub) {
    return { ok: false, error: "Campaign not found" };
  }

  if (!campaign.content) {
    return {
      ok: false,
      error: "Generate campaign content first before regenerating the banner.",
    };
  }

  const claimed = await prisma.campaign.updateMany({
    where: {
      id: campaignId,
      userId: session.sub,
      status: { notIn: ["QUEUED", "GENERATING"] },
    },
    data: { status: "QUEUED" },
  });

  if (claimed.count === 0) {
    return {
      ok: false,
      alreadyRunning: true,
      error: "Generation is already in progress for this campaign.",
    };
  }

  try {
    await getCampaignQueue().add("regenerate-image", {
      campaignId,
      imageOnly: true,
    });
  } catch (err) {
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: campaign.status },
    });
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to queue image regeneration job.",
    };
  }

  revalidatePath(`/dashboard/campaigns/${campaignId}`);

  return { ok: true, status: "QUEUED" };
}