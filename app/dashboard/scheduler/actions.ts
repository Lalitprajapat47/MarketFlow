"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Platform } from "@prisma/client";

function parseIndiaDateTimeLocal(value: string): Date {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);

  if (!match) {
    throw new Error("Invalid scheduled date and time.");
  }

  const [, year, month, day, hour, minute, second = "0"] = match;

  const parts = [
    Number(year),
    Number(month),
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  ];

  // Treat the selected wall-clock time as India Standard Time (UTC+05:30).
  const wallClock = new Date(
    Date.UTC(
      parts[0],
      parts[1] - 1,
      parts[2],
      parts[3],
      parts[4],
      parts[5]
    )
  );

  // Reject invalid calendar dates and time values.
  if (
    wallClock.getUTCFullYear() !== parts[0] ||
    wallClock.getUTCMonth() !== parts[1] - 1 ||
    wallClock.getUTCDate() !== parts[2] ||
    wallClock.getUTCHours() !== parts[3] ||
    wallClock.getUTCMinutes() !== parts[4] ||
    wallClock.getUTCSeconds() !== parts[5]
  ) {
    throw new Error("Invalid scheduled date and time.");
  }

  return new Date(wallClock.getTime() - 330 * 60 * 1000);
}

export async function schedulePost(formData: FormData) {
  // Keep this timer inside the action so every submission gets its own timing.
  const startedAt = Date.now();
  const logTime = (step: string) => {
    console.log(`[SchedulePost] ${step}: ${Date.now() - startedAt}ms`);
  };

  logTime("Started");

  const session = await getSession();
  logTime("Session loaded");

  if (!session) redirect("/login");

  const campaignId = formData.get("campaignId") as string;
  const platform = formData.get("platform") as Platform;
  const content = (formData.get("content") as string)?.trim();
  const scheduledAtRaw = formData.get("scheduledAt") as string;

  if (!campaignId || !platform || !content || !scheduledAtRaw) {
    throw new Error("All fields are required.");
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  logTime("Campaign lookup completed");

  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  const scheduledAt = parseIndiaDateTimeLocal(scheduledAtRaw);
  if (scheduledAt.getTime() <= Date.now()) {
    throw new Error("Pick a time in the future.");
  }

  await prisma.scheduledPost.create({
    data: {
      campaignId,
      platform,
      content,
      scheduledAt,
      status: "PENDING",
    },
  });
  logTime("Post created");

  revalidatePath("/dashboard/scheduler");
  logTime("Revalidation completed");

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

export async function retryScheduledPost(postId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  const post = await prisma.scheduledPost.findUnique({
    where: { id: postId },
    include: { campaign: true },
  });

  if (!post || post.campaign.userId !== session.sub) {
    throw new Error("Scheduled post not found.");
  }

  if (post.status !== "FAILED") {
    throw new Error("Only failed posts can be retried.");
  }

  await prisma.scheduledPost.update({
    where: { id: postId },
    data: {
      status: "PENDING",
      attempts: 0,
      lastError: null,
      processingStartedAt: null,
      nextAttemptAt: new Date(),
      scheduledAt: new Date(),
    },
  });

  revalidatePath("/dashboard/scheduler");
}