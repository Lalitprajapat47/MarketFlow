"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Platform } from "@prisma/client";

export async function connectWordPress(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const siteUrl = (formData.get("siteUrl") as string)
    ?.trim()
    .replace(/\/$/, "");

  const username = (formData.get("username") as string)?.trim();
  const appPassword = (formData.get("appPassword") as string)?.trim();

  if (!siteUrl || !username || !appPassword) {
    throw new Error("All WordPress fields are required.");
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(siteUrl);
  } catch {
    throw new Error("Please enter a valid WordPress site URL.");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("WordPress site URL must use HTTPS.");
  }

  const basicAuth = Buffer.from(
    `${username}:${appPassword}`
  ).toString("base64");

  const testRes = await fetch(
    `${siteUrl}/wp-json/wp/v2/users/me`,
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
      },
      signal: AbortSignal.timeout(15000),
    }
  );

  if (!testRes.ok) {
    throw new Error(
      "Couldn't verify those WordPress credentials. Double-check the site URL, username and application password."
    );
  }

  await prisma.socialAccount.upsert({
    where: {
      userId_platform: {
        userId: session.sub,
        platform: "WORDPRESS",
      },
    },
    create: {
      userId: session.sub,
      platform: "WORDPRESS",
      accountLabel: siteUrl,
      accessToken: appPassword,
      meta: {
        siteUrl,
        username,
      },
    },
    update: {
      accountLabel: siteUrl,
      accessToken: appPassword,
      meta: {
        siteUrl,
        username,
      },
    },
  });

  revalidatePath("/dashboard/integrations");
}


export async function disconnectAccount(platform: Platform) {
  const session = await getSession();
  if (!session) redirect("/login");

  await prisma.socialAccount.deleteMany({
    where: {
      userId: session.sub,
      platform,
    },
  });

  revalidatePath("/dashboard/integrations");
}