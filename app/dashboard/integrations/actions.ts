"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Platform } from "@prisma/client";
import { normalizeWordPressSiteUrl, requestWordPressApi } from "@/lib/security/wordpress-url";
import { encryptSecret } from "@/lib/security/secrets";

export async function connectWordPress(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const rawSiteUrl = formData.get("siteUrl");
  const username = formData.get("username");
  const appPassword = formData.get("appPassword");

  if (
    typeof rawSiteUrl !== "string" ||
    typeof username !== "string" ||
    typeof appPassword !== "string" ||
    !rawSiteUrl.trim() ||
    !username.trim() ||
    !appPassword.trim()
  ) {
    throw new Error("All WordPress fields are required.");
  }

  const siteUrl = normalizeWordPressSiteUrl(rawSiteUrl);
  const normalizedUsername = username.trim();
  const normalizedAppPassword = appPassword.trim();

  const basicAuth = Buffer.from(
    `${normalizedUsername}:${normalizedAppPassword}`
  ).toString("base64");

  const testRes = await requestWordPressApi(
    siteUrl,
    "/wp-json/wp/v2/users/me",
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
      },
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
      accessToken: encryptSecret(normalizedAppPassword),
      meta: {
        siteUrl,
        username: normalizedUsername,
      },
    },
    update: {
      accountLabel: siteUrl,
      accessToken: encryptSecret(normalizedAppPassword),
      meta: {
        siteUrl,
        username: normalizedUsername,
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