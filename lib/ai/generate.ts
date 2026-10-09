import { generateJSON as geminiGenerateJSON, generateImage as geminiGenerateImage, editImage as geminiEditImage, type GeneratedImage } from "./gemini";
import { generateJSON as nvidiaGenerateJSON } from "./nvidia";
import { generateImagePollinations } from "./pollinations";
import { generateImageCloudflare } from "./cloudflare";
import { editImageFal } from "./fal";
import { removeBackground } from "./background-removal";
import { compositeBanner } from "./composite-banner";
import type { Campaign } from "@prisma/client";

// Which provider handles TEXT generation (product analysis, blog, social
// copy) is controlled by AI_TEXT_PROVIDER in .env — "gemini" (default)
// or "nvidia". Image generation always uses Gemini's image model, since
// Nemotron doesn't generate images.
function generateStructured<T>(
  prompt: string,
  schema: Record<string, unknown>
): Promise<T> {
  if (process.env.AI_TEXT_PROVIDER === "nvidia") {
    return nvidiaGenerateJSON<T>(prompt);
  }
  return geminiGenerateJSON<T>(prompt, schema);
}

// ------------------------------------------------------------
// Step 1: Product Analysis
// Every later step is built on top of this, so the blog and
// social copy all stay consistent with the same positioning.
// ------------------------------------------------------------

export type ProductAnalysis = {
  targetAudience: string;
  sellingPoints: string[];
  toneGuidance: string;
};

const analysisSchema = {
  type: "object",
  properties: {
    targetAudience: { type: "string" },
    sellingPoints: { type: "array", items: { type: "string" } },
    toneGuidance: { type: "string" },
  },
  required: ["targetAudience", "sellingPoints", "toneGuidance"],
};

export async function analyzeProduct(
  campaign: Campaign
): Promise<ProductAnalysis> {
  const prompt = `You are a marketing strategist. Analyze this product and return a JSON object.

Product name: ${campaign.productName}
Description: ${campaign.description}
Price: ${campaign.price ?? "Not specified"}
Stated audience: ${campaign.audience || "Not specified — infer a sensible one"}
Desired tone: ${campaign.tone}

Return a JSON object with exactly these fields:
- targetAudience: a specific, one-sentence description of who this is for
- sellingPoints: an array of 3 to 5 short, concrete selling points (not generic fluff)
- toneGuidance: one sentence describing how the copy should sound, consistent with the desired tone above`;

  return generateStructured<ProductAnalysis>(prompt, analysisSchema);
}

// ------------------------------------------------------------
// Step 2: Blog generation
// ------------------------------------------------------------

export type BlogContent = {
  seoTitle: string;
  metaDescription: string;
  blogMarkdown: string;
};

const blogSchema = {
  type: "object",
  properties: {
    seoTitle: { type: "string" },
    metaDescription: { type: "string" },
    blogMarkdown: { type: "string" },
  },
  required: ["seoTitle", "metaDescription", "blogMarkdown"],
};

export async function generateBlog(
  campaign: Campaign,
  analysis: ProductAnalysis
): Promise<BlogContent> {
  const prompt = `Write an SEO-optimized blog post promoting this product, in Markdown.

Product: ${campaign.productName}
Description: ${campaign.description}
Target audience: ${analysis.targetAudience}
Selling points: ${analysis.sellingPoints.join("; ")}
Tone: ${analysis.toneGuidance}

Return a JSON object with exactly these fields:
- seoTitle: an SEO-friendly title (under 60 characters)
- metaDescription: a meta description (under 155 characters)
- blogMarkdown: a 300-500 word blog post in Markdown with a heading and short paragraphs, weaving in the selling points naturally. Do not invent statistics or claims that weren't given above.`;

  return generateStructured<BlogContent>(prompt, blogSchema);
}

// ------------------------------------------------------------
// Step 3: Social post generation
// ------------------------------------------------------------

export type SocialContent = {
  xPost: string;
  linkedinPost: string;
  instagramCaption: string;
  hashtags: string[];
};

const socialSchema = {
  type: "object",
  properties: {
    xPost: { type: "string" },
    linkedinPost: { type: "string" },
    instagramCaption: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
  },
  required: ["xPost", "linkedinPost", "instagramCaption", "hashtags"],
};

export async function generateSocial(
  campaign: Campaign,
  analysis: ProductAnalysis
): Promise<SocialContent> {
  const prompt = `Write platform-specific social media copy for this product.

Product: ${campaign.productName}
Target audience: ${analysis.targetAudience}
Selling points: ${analysis.sellingPoints.join("; ")}
Tone: ${analysis.toneGuidance}

Return a JSON object with exactly these fields:
- xPost: under 280 characters, punchy, no more than 2 hashtags inline
- linkedinPost: 3-5 sentences, slightly more professional framing
- instagramCaption: short, engaging, can use emojis sparingly
- hashtags: an array of 5 to 8 relevant hashtags, without the # symbol`;

  return generateStructured<SocialContent>(prompt, socialSchema);
}

// ------------------------------------------------------------
// Step 4: Marketing banner image
// Always uses Gemini's image model regardless of AI_TEXT_PROVIDER —
// runs in parallel with the blog/social steps, all downstream of the
// same product analysis.
// ------------------------------------------------------------

async function fetchAsBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch uploaded product image (${res.status})`);
  }
  const arrayBuffer = await res.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const mimeType = res.headers.get("content-type") || "image/jpeg";
  return { base64, mimeType };
}

const DRAMATIC_EDIT_PROMPT = `Transform this exact product photo into a premium, dramatic advertisement-quality marketing banner — the kind of image used in high-end tech/product ad campaigns.

Keep the product itself completely unchanged — preserve its exact shape, color, branding, logo and every identifying detail. Only transform the presentation around it:
- Place it against a dark, moody studio background
- Add dramatic colored accent/rim lighting that complements the product's own colors
- Add subtle atmospheric effects — soft smoke/fog, gentle glow — for depth
- Add a soft reflective floor beneath the product
- Professional, cinematic product-advertisement photography, centered composition, sharp focus on the product

Do not add any text, letters, numbers, or watermarks to the image. Do not change the product itself — only its surroundings and lighting.`;

export async function generateBannerImage(
  campaign: Campaign,
  analysis: ProductAnalysis
): Promise<GeneratedImage> {
  // Tier 0 (best quality, paid — a few cents/image): fal.ai's hosted
  // FLUX Kontext model editing the user's own uploaded photo. This is
  // the tier that reliably achieves the dramatic, ad-quality look —
  // unlike Gemini's free image-edit tier, whose practical free
  // allowance is too small to depend on.
  if (campaign.imageUrl && process.env.FAL_API_KEY) {
    try {
      return await editImageFal(campaign.imageUrl, DRAMATIC_EDIT_PROMPT);
    } catch (err) {
      console.error("fal.ai image editing failed, falling back to Gemini:", err);
      // fall through to tier 1
    }
  }

  // Tier 1 (same quality tier, free but quota-limited): the same kind
  // of generative edit via Gemini. Works when the daily free allowance
  // for the image model hasn't been used up yet.
  if (campaign.imageUrl) {
    try {
      const input = await fetchAsBase64(campaign.imageUrl);
      return await geminiEditImage(input.base64, input.mimeType, DRAMATIC_EDIT_PROMPT);
    } catch (err) {
      console.error(
        "Gemini image editing failed, falling back to background removal:",
        err
      );
      // fall through to tier 2
    }
  }

  // Tier 2 (reliable fallback): deterministic background removal +
  // compositing. Not generative AI — a detection model cuts the actual
  // uploaded product out and `sharp` places it on a clean gradient.
  // Simpler look than tiers 0-1, but never fails due to AI demand/overload.
  if (campaign.imageUrl && process.env.POOF_API_KEY) {
    try {
      const cutout = await removeBackground(campaign.imageUrl);
      const composited = await compositeBanner(cutout);
      return { base64: composited.toString("base64"), mimeType: "image/png" };
    } catch (err) {
      console.error(
        "Background removal/compositing failed, falling back to text-to-image:",
        err
      );
      // fall through to tier 3
    }
  }

  // Tier 3 (last resort): no uploaded photo, or all tiers above
  // failed — generate a fresh image from the text description instead.
  // This is the only tier where the output product may look different
  // from what was actually uploaded.
  const prompt = `Professional e-commerce product photography of: ${campaign.productName} — ${campaign.description}.
Key selling points to visually reflect: ${analysis.sellingPoints.join(", ")}.

Style: studio product shot, centered composition, plain solid-color or softly gradient background, clean studio lighting, high-end catalog/advertisement photography, sharp focus on the product only.

Strictly avoid: any human hands, people, body parts, lifestyle or candid settings, cluttered backgrounds, text, letters, numbers, logos or watermarks. The product must be the only subject, isolated against a simple background, like a premium product listing photo.`;

  // AI_IMAGE_PROVIDER in .env: "gemini" (default), "pollinations", or
  // "cloudflare" — Pollinations and Cloudflare need no Gemini quota at
  // all, useful when Gemini's image model is overloaded. Both only do
  // text-to-image, not editing the uploaded photo; Cloudflare's FLUX
  // model gives noticeably better, watermark-free quality than
  // Pollinations' anonymous tier.
  if (process.env.AI_IMAGE_PROVIDER === "cloudflare") {
    return generateImageCloudflare(prompt);
  }
  if (process.env.AI_IMAGE_PROVIDER === "pollinations") {
    return generateImagePollinations(prompt);
  }
  return geminiGenerateImage(prompt);
}