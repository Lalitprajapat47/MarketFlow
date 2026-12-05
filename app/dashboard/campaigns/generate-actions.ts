
"use server";

import { revalidatePath } from "next/cache";
import { getCampaignQueue } from "@/lib/queue";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// This no longer does any AI work itself — it just validates ownership,
// marks the campaign as QUEUED, and hands the job to BullMQ. The actual
// generation happens in workers/campaign-worker.ts, running as a
// separate process. This keeps the app responsive even if many
// campaigns are generating at once.

export async function generateCampaignContent(campaignId: string) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "QUEUED" },
  });

  // Create/access the BullMQ queue only when actually needed.
  await getCampaignQueue().add("generate", { campaignId });

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");
}

// Same idea, but only touches the banner image — skips re-writing the
// blog and social copy, which were probably already fine.

export async function regenerateCampaignImage(campaignId: string) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "QUEUED" },
  });

  // Create/access the BullMQ queue only when actually needed.
  await getCampaignQueue().add("regenerate-image", {
    campaignId,
    imageOnly: true,
  });

  revalidatePath(`/dashboard/campaigns/${campaignId}`);
}
