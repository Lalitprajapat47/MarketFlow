
import type { SocialAccount } from "@prisma/client";
import { decryptSecret } from "@/lib/security/secrets";

const API_VERSION = process.env.META_GRAPH_API_VERSION || "v27.0";
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

type MetaResponse = {
  id?: string;
  status_code?: string;
  error?: { message?: string; code?: number };
};

async function metaRequest(
  path: string,
  token: string,
  params: Record<string, string> = {},
  method: "GET" | "POST" = "POST"
): Promise<MetaResponse> {
  const url = new URL(`${BASE_URL}/${path}`);
  const body = new URLSearchParams({
    ...params,
    access_token: token,
  });

  const response = await fetch(
    method === "GET" ? `${url}?${body}` : url,
    {
      method,
      headers:
        method === "POST"
          ? { "Content-Type": "application/x-www-form-urlencoded" }
          : undefined,
      body: method === "POST" ? body : undefined,
      signal: AbortSignal.timeout(30_000),
    }
  );

  const data = (await response.json()) as MetaResponse;

  if (!response.ok || data.error) {
    throw new Error(
      `Instagram API failed (${response.status}): ${
        data.error?.message || "Unknown Meta API error"
      }`
    );
  }

  return data;
}

export async function publishToInstagram(
  account: SocialAccount,
  caption: string,
  imageUrl: string
): Promise<{ mediaId: string }> {
  const meta = account.meta as {
    instagramUserId?: string;
  } | null;

  const instagramUserId = meta?.instagramUserId;
  const accessToken = decryptSecret(account.accessToken);

  if (!instagramUserId) {
    throw new Error("Instagram account ID missing. Reconnect Instagram.");
  }

  if (!caption.trim()) {
    throw new Error("Instagram caption cannot be empty.");
  }

  const parsedUrl = new URL(imageUrl);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("Instagram image URL must use HTTPS.");
  }

  // 1. Create the image container.
  const container = await metaRequest(
    `${instagramUserId}/media`,
    accessToken,
    {
      image_url: imageUrl,
      caption: caption.trim(),
    }
  );

  if (!container.id) {
    throw new Error("Instagram did not return a media container ID.");
  }

  // 2. Wait until Meta finishes processing the image.
  let status = "IN_PROGRESS";
  const deadline = Date.now() + 5 * 60 * 1000;

  while (Date.now() < deadline) {
    const result = await metaRequest(
      container.id,
      accessToken,
      { fields: "status_code" },
      "GET"
    );

    status = result.status_code || "";

    if (status === "FINISHED") break;

    if (status === "ERROR" || status === "EXPIRED") {
      throw new Error(`Instagram container status: ${status}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  if (status !== "FINISHED") {
    throw new Error("Instagram image processing timed out.");
  }

  // 3. Publish the finished container.
  const published = await metaRequest(
    `${instagramUserId}/media_publish`,
    accessToken,
    { creation_id: container.id }
  );

  if (!published.id) {
    throw new Error("Instagram did not return a published media ID.");
  }

  return { mediaId: published.id };
}
