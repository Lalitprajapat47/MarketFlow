// Alternative image-generation provider using Pollinations.ai's legacy
// endpoint — genuinely free, no API key or signup required at all.
//
// Trade-off: the anonymous tier is rate-limited (roughly one request
// every 15 seconds) and may include a small watermark. For a student
// project generating one banner per campaign, the rate limit is a
// non-issue; the watermark is the honest cost of "zero setup, zero cost".
// Signing up free at https://enter.pollinations.ai removes both if it
// becomes annoying later.

import type { GeneratedImage } from "./gemini";

export async function generateImagePollinations(
  prompt: string
): Promise<GeneratedImage> {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024`;

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Pollinations image request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const arrayBuffer = await res.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const mimeType = res.headers.get("content-type") || "image/jpeg";

  return { base64, mimeType };
}