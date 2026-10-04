// Alternative text-to-image provider using Cloudflare Workers AI's free
// tier (10,000 neurons/day, no card — roughly 20-170 images/day
// depending on the model). Uses FLUX.1-schnell by default, which gives
// noticeably better quality than Pollinations' anonymous tier and has
// no watermark.
//
// Important: like Pollinations, this is TEXT-TO-IMAGE only — it cannot
// edit the user's uploaded photo the way Gemini's editImage can. It
// generates a brand-new image from the text description, so the
// product in the result may look different from what was uploaded.
// It's a quality upgrade for the "no uploaded photo" / "editing failed"
// fallback path, not a replacement for Gemini's editing tier.

import type { GeneratedImage } from "./gemini";

export async function generateImageCloudflare(
  prompt: string
): Promise<GeneratedImage> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    throw new Error(
      "CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN is not set. Add them to .env — free account at https://dash.cloudflare.com"
    );
  }

  const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiToken}`,
    },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Cloudflare image request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const base64: string | undefined = data?.result?.image;

  if (!base64) {
    throw new Error("Cloudflare did not return an image.");
  }

  return { base64, mimeType: "image/png" };
}