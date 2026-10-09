// Paid, high-quality image-editing provider using fal.ai's hosted
// FLUX Kontext model. This is the tier that actually achieves the
// "dramatic ad-quality" look — colored lighting, smoke, reflections —
// reliably, unlike Gemini's free image-edit tier which has a very
// small practical free allowance.
//
// Cost: a few cents (₹1-5) per image on the "pro" tier. Sign up and
// add a small prepaid balance at https://fal.ai/dashboard/billing

import type { GeneratedImage } from "./gemini";

const DEFAULT_MODEL = "fal-ai/flux-pro/kontext";

export async function editImageFal(
  imageUrl: string,
  prompt: string
): Promise<GeneratedImage> {
  const apiKey = process.env.FAL_API_KEY;
  if (!apiKey) {
    throw new Error(
      "FAL_API_KEY is not set. Add it to .env — sign up at https://fal.ai"
    );
  }

  const model = process.env.FAL_MODEL || DEFAULT_MODEL;

  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    // fal.ai takes the source image as a URL directly — our uploaded
    // photo is already a Cloudinary URL, so no base64 conversion needed.
    body: JSON.stringify({ prompt, image_url: imageUrl }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`fal.ai request failed (${res.status}): ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const outputUrl: string | undefined = data?.images?.[0]?.url;

  if (!outputUrl) {
    throw new Error("fal.ai did not return an image.");
  }

  // Download the result so it can be re-uploaded to our own Cloudinary
  // account via the existing upload flow, keeping all campaign assets
  // in one place rather than linking to fal.ai's temporary storage.
  const imgRes = await fetch(outputUrl);
  if (!imgRes.ok) {
    throw new Error(`Failed to download fal.ai result (${imgRes.status})`);
  }
  const arrayBuffer = await imgRes.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const mimeType = imgRes.headers.get("content-type") || "image/png";

  return { base64, mimeType };
}