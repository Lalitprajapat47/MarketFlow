
import type { SocialAccount } from "@prisma/client";

const GRAPH_API_VERSION =
  process.env.META_GRAPH_API_VERSION || "v27.0";

type InstagramMeta = {
  instagramUserId?: string;
  username?: string;
};

type GraphApiResponse = {
  id?: string;
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
};

function getInstagramUserId(account: SocialAccount): string {
  const meta = account.meta as InstagramMeta | null;

  if (!meta?.instagramUserId) {
    throw new Error(
      "Instagram account ID missing. Reconnect your Instagram account."
    );
  }

  return meta.instagramUserId;
}

async function graphPost(
  account: SocialAccount,
  endpoint: string,
  params: Record<string, string>
): Promise<GraphApiResponse> {
  const url = new URL(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${endpoint}`
  );

  const body = new URLSearchParams({
    ...params,
    access_token: account.accessToken,
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    signal: AbortSignal.timeout(30_000),
  });

  const data = (await response.json()) as GraphApiResponse;

  if (!response.ok || data.error) {
    const message =
      data.error?.message || `Meta Graph API error (${response.status})`;

    throw new Error(
      `Instagram API: ${message} [HTTP ${response.status}]`
    );
  }

  return data;
}

/**
 * Publishes a single image feed post to an Instagram
 * Professional account (Business or Creator).
 *
 * imageUrl must be publicly accessible over HTTPS.
 */
export async function publishToInstagram(
  account: SocialAccount,
  caption: string,
  imageUrl: string
): Promise<{ mediaId: string }> {
  const instagramUserId = getInstagramUserId(account);

  if (!caption.trim()) {
    throw new Error("Instagram caption cannot be empty.");
  }

  const parsedImageUrl = new URL(imageUrl);

  if (parsedImageUrl.protocol !== "https:") {
    throw new Error("Instagram image URL must use HTTPS.");
  }

  // Step 1: Create an image media container.
  const container = await graphPost(
    account,
    `${instagramUserId}/media`,
    {
      image_url: imageUrl,
      caption: caption.trim(),
    }
  );

  if (!container.id) {
    throw new Error("Instagram did not return a media container ID.");
  }

  // Step 2: Publish the created container.
  const published = await graphPost(
    account,
    `${instagramUserId}/media_publish`,
    {
      creation_id: container.id,
    }
  );

  if (!published.id) {
    throw new Error("Instagram did not return a published media ID.");
  }

  return { mediaId: published.id };
}
