
import type { SocialAccount } from "@prisma/client";
import { decryptSecret } from "@/lib/security/secrets";

const DEFAULT_LINKEDIN_VERSION = "202610";

function getHeaders(account: SocialAccount) {
  return {
    Authorization: `Bearer ${decryptSecret(account.accessToken)}`,
    "LinkedIn-Version":
      process.env.LINKEDIN_API_VERSION || DEFAULT_LINKEDIN_VERSION,
    "X-Restli-Protocol-Version": "2.0.0",
  };
}

async function uploadLinkedInImage(
  account: SocialAccount,
  imageUrl: string,
  ownerUrn: string
): Promise<string> {
  const parsedUrl = new URL(imageUrl);

  if (parsedUrl.protocol !== "https:") {
    throw new Error("LinkedIn image URL must use HTTPS.");
  }

  // Download the generated image from its public URL.
  const imageResponse = await fetch(imageUrl);

  if (!imageResponse.ok) {
    throw new Error(
      `Could not download campaign image (${imageResponse.status}).`
    );
  }

  const contentType =
    imageResponse.headers.get("content-type")?.split(";")[0] ||
    "image/jpeg";

  if (!["image/jpeg", "image/png", "image/gif"].includes(contentType)) {
    throw new Error(
      `Unsupported LinkedIn image format: ${contentType}`
    );
  }

  const imageBytes = await imageResponse.arrayBuffer();

  if (imageBytes.byteLength === 0) {
    throw new Error("Campaign image is empty.");
  }

  const headers = getHeaders(account);

  // Step 1: Ask LinkedIn to initialize an image upload.
  const initializeResponse = await fetch(
    "https://api.linkedin.com/rest/images?action=initializeUpload",
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: ownerUrn,
        },
      }),
    }
  );

  if (!initializeResponse.ok) {
    const body = await initializeResponse.text().catch(() => "");
    throw new Error(
      `LinkedIn image initialization failed (${initializeResponse.status}): ${body.slice(0, 500)}`
    );
  }

  const initializeData = (await initializeResponse.json()) as {
    value?: {
      uploadUrl?: string;
      image?: string;
    };
  };

  const uploadUrl = initializeData.value?.uploadUrl;
  const imageUrn = initializeData.value?.image;

  if (!uploadUrl || !imageUrn) {
    throw new Error("LinkedIn did not return an image upload URL or URN.");
  }

  // Step 2: Upload the actual image bytes.
  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
    },
    body: imageBytes,
  });

  if (!uploadResponse.ok) {
    const body = await uploadResponse.text().catch(() => "");
    throw new Error(
      `LinkedIn image upload failed (${uploadResponse.status}): ${body.slice(0, 500)}`
    );
  }

  return imageUrn;
}

export async function publishToLinkedIn(
  account: SocialAccount,
  text: string,
  imageUrl?: string | null
) {
  const meta = account.meta as { authorUrn?: string } | null;

  if (!meta?.authorUrn) {
    throw new Error(
      "Missing LinkedIn author URN — try reconnecting the account."
    );
  }

  const headers = getHeaders(account);

  // Upload an image only when a campaign image URL exists.
  const imageUrn = imageUrl
    ? await uploadLinkedInImage(account, imageUrl, meta.authorUrn)
    : null;

  const postBody = {
    author: meta.authorUrn,
    commentary: text,
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    ...(imageUrn
      ? {
          content: {
            media: {
              id: imageUrn,
            },
          },
        }
      : {}),
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  const res = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(postBody),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const hint =
      res.status === 426
        ? " LinkedIn-Version is not active. Update LINKEDIN_API_VERSION in .env."
        : "";

    throw new Error(
      `LinkedIn publish failed (${res.status})${hint}: ${body.slice(0, 500)}`
    );
  }
}
