
import type { SocialAccount } from "@prisma/client";
import { decryptSecret } from "@/lib/security/secrets";

const X_API = "https://api.x.com/2";

async function readError(res: Response) {
  const body = await res.text().catch(() => "");
  return body.slice(0, 500);
}

async function uploadXImage(
  account: SocialAccount,
  imageUrl: string
): Promise<string> {
  const parsedUrl = new URL(imageUrl);

  if (parsedUrl.protocol !== "https:") {
    throw new Error("X image URL must use HTTPS.");
  }

  // Download campaign image.
  const imageResponse = await fetch(imageUrl);

  if (!imageResponse.ok) {
    throw new Error(
      `Campaign image download failed (${imageResponse.status}).`
    );
  }

  const contentType =
    imageResponse.headers.get("content-type")?.split(";")[0] ||
    "image/jpeg";

  if (!["image/jpeg", "image/png"].includes(contentType)) {
    throw new Error(`Unsupported X image format: ${contentType}`);
  }

  const imageBuffer = Buffer.from(
    await imageResponse.arrayBuffer()
  );

  if (imageBuffer.length === 0) {
    throw new Error("Campaign image is empty.");
  }

  // X standard image limit: 5 MB.
  if (imageBuffer.length > 5 * 1024 * 1024) {
    throw new Error("X image must be 5 MB or smaller.");
  }

  const headers = {
    Authorization: `Bearer ${decryptSecret(account.accessToken)}`,
  };

  // 1. Initialize upload.
  const initializeResponse = await fetch(
    `${X_API}/media/upload/initialize`,
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        media_type: contentType,
        total_bytes: imageBuffer.length,
        media_category: "tweet_image",
      }),
    }
  );

  if (!initializeResponse.ok) {
    throw new Error(
      `X image initialization failed (${initializeResponse.status}): ${await readError(initializeResponse)}`
    );
  }

  const initializeData = (await initializeResponse.json()) as {
    data?: {
      id?: string;
    };
  };

  const mediaId = initializeData.data?.id;

  if (!mediaId) {
    throw new Error("X did not return a media ID.");
  }

  // 2. Append image bytes.
  const form = new FormData();

  form.append("segment_index", "0");
  form.append(
    "media",
    new Blob([new Uint8Array(imageBuffer)], {
      type: contentType,
    }),
    contentType === "image/png" ? "campaign.png" : "campaign.jpg"
  );

  const appendResponse = await fetch(
    `${X_API}/media/upload/${mediaId}/append`,
    {
      method: "POST",
      headers,
      body: form,
    }
  );

  if (!appendResponse.ok) {
    throw new Error(
      `X image upload failed (${appendResponse.status}): ${await readError(appendResponse)}`
    );
  }

  // 3. Finalize upload.
  const finalizeResponse = await fetch(
    `${X_API}/media/upload/${mediaId}/finalize`,
    {
      method: "POST",
      headers,
    }
  );

  if (!finalizeResponse.ok) {
    throw new Error(
      `X image finalization failed (${finalizeResponse.status}): ${await readError(finalizeResponse)}`
    );
  }

  const finalizeData = (await finalizeResponse.json()) as {
    data?: {
      processing_info?: {
        state?: string;
        check_after_secs?: number;
        error?: { message?: string };
      };
    };
  };

  // 4. Poll only if X reports asynchronous processing.
  let state = finalizeData.data?.processing_info?.state;

  while (state && state !== "succeeded") {
    if (state === "failed") {
      throw new Error(
        finalizeData.data?.processing_info?.error?.message ||
        "X image processing failed."
      );
    }

    const waitSeconds =
      finalizeData.data?.processing_info?.check_after_secs ?? 1;

    await new Promise((resolve) =>
      setTimeout(resolve, waitSeconds * 1000)
    );

    const statusUrl = new URL(`${X_API}/media/upload`);
    statusUrl.searchParams.set("command", "STATUS");
    statusUrl.searchParams.set("media_id", mediaId);

    const statusResponse = await fetch(statusUrl, {
      headers,
    });

    if (!statusResponse.ok) {
      throw new Error(
        `X image status check failed (${statusResponse.status}): ${await readError(statusResponse)}`
      );
    }

    const statusData = (await statusResponse.json()) as {
      data?: {
        processing_info?: {
          state?: string;
          check_after_secs?: number;
          error?: { message?: string };
        };
      };
    };

    const info = statusData.data?.processing_info;
    state = info?.state;

    if (state === "failed") {
      throw new Error(
        info?.error?.message || "X image processing failed."
      );
    }

    if (!state) break;

    finalizeData.data = { processing_info: info };
  }

  return mediaId;
}

export async function publishToX(
  account: SocialAccount,
  text: string,
  imageUrl?: string | null
) {
  const mediaId = imageUrl
    ? await uploadXImage(account, imageUrl)
    : null;

  const body = {
    text,
    ...(mediaId
      ? {
          media: {
            media_ids: [mediaId],
          },
        }
      : {}),
  };

  const response = await fetch(`${X_API}/tweets`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${decryptSecret(account.accessToken)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(
      `X publish failed (${response.status}): ${await readError(response)}`
    );
  }
}
