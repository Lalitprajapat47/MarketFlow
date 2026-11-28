"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Platform } from "@prisma/client";

const META_API_VERSION =
  process.env.META_GRAPH_API_VERSION || "v27.0";

const META_BASE_URL = `https://graph.facebook.com/${META_API_VERSION}`;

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

export async function connectInstagram(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const instagramUserId = (
    formData.get("instagramUserId") as string
  )?.trim();

  const accessToken = (
    formData.get("accessToken") as string
  )?.trim();

  if (!instagramUserId || !accessToken) {
    throw new Error(
      "Instagram User ID and Access Token are required."
    );
  }

  if (!/^\d+$/.test(instagramUserId)) {
    throw new Error("Invalid Instagram User ID.");
  }

  const verifyUrl = new URL(
    `${META_BASE_URL}/${instagramUserId}`
  );

  verifyUrl.searchParams.set(
    "fields",
    "id,username,account_type"
  );

  verifyUrl.searchParams.set("access_token", accessToken);

  const verifyResponse = await fetch(verifyUrl, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });

  const verifyData = (await verifyResponse.json()) as {
    id?: string;
    username?: string;
    account_type?: string;
    error?: {
      message?: string;
    };
  };

  if (!verifyResponse.ok || verifyData.error) {
    throw new Error(
      `Instagram verification failed: ${
        verifyData.error?.message || "Invalid access token or account ID."
      }`
    );
  }

  if (verifyData.id !== instagramUserId) {
    throw new Error(
      "Instagram User ID verification failed."
    );
  }

  if (!verifyData.username) {
    throw new Error(
      "Instagram username could not be retrieved."
    );
  }

  const accountType = verifyData.account_type;

  if (
    accountType &&
    !["BUSINESS", "MEDIA_CREATOR"].includes(accountType)
  ) {
    throw new Error(
      "Instagram account must be a Professional Business or Creator account."
    );
  }

  await prisma.socialAccount.upsert({
    where: {
      userId_platform: {
        userId: session.sub,
        platform: "INSTAGRAM",
      },
    },
    create: {
      userId: session.sub,
      platform: "INSTAGRAM",
      accountLabel: `@${verifyData.username}`,
      accessToken,
      meta: {
        instagramUserId,
        username: verifyData.username,
        accountType: accountType || "UNKNOWN",
      },
    },
    update: {
      accountLabel: `@${verifyData.username}`,
      accessToken,
      meta: {
        instagramUserId,
        username: verifyData.username,
        accountType: accountType || "UNKNOWN",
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