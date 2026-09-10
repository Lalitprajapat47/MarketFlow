"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Platform } from "@prisma/client";

export async function schedulePost(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const campaignId = formData.get("campaignId") as string;
  const platform = formData.get("platform") as Platform;
  const content = (formData.get("content") as string)?.trim();
  const scheduledAtRaw = formData.get("scheduledAt") as string;

  if (!campaignId || !platform || !content || !scheduledAtRaw) {
    throw new Error("All fields are required.");
  }

  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  const scheduledAt = new Date(scheduledAtRaw);
  if (scheduledAt.getTime() <= Date.now()) {
    throw new Error("Pick a time in the future.");
  }

  await prisma.scheduledPost.create({
    data: { campaignId, platform, content, scheduledAt, status: "PENDING" },
  });

  revalidatePath("/dashboard/scheduler");
  redirect("/dashboard/scheduler");
}

export async function cancelScheduledPost(postId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  const post = await prisma.scheduledPost.findUnique({
    where: { id: postId },
    include: { campaign: true },
  });
  if (!post || post.campaign.userId !== session.sub) {
    throw new Error("Not found");
  }

  await prisma.scheduledPost.delete({ where: { id: postId } });
  revalidatePath("/dashboard/scheduler");
}
