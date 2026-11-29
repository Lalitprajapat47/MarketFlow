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
  const prompt = `
You are an experienced SEO content writer and conversion-focused marketing strategist.

Create a high-quality, original WordPress blog post for the product below.

PRODUCT DETAILS:
Name: ${campaign.productName}
Description: ${campaign.description}
Price: ${campaign.price ?? "Not provided"}
Target audience: ${analysis.targetAudience}
Key selling points: ${analysis.sellingPoints.join("; ")}
Brand tone: ${analysis.toneGuidance}

CONTENT REQUIREMENTS:
- Write naturally for the target audience.
- Make the content informative, persuasive, and useful.
- Avoid generic AI-sounding phrases and repetitive claims.
- Do not invent product specifications, customer reviews, discounts, guarantees, statistics, or certifications.
- Mention the price only when provided.
- Use the same language as the product description unless explicitly instructed otherwise.
- Focus on benefits supported by the product details.
- Include a natural call to action without inventing a purchase URL.

SEO REQUIREMENTS:
- Create a compelling SEO title under 60 characters.
- Create a meta description under 155 characters.
- Include the product name naturally in the title and introduction.
- Use relevant search terms naturally without keyword stuffing.
- Structure the article with Markdown headings (## and ###).
- Use short paragraphs and occasional bullet points.
- Write approximately 400-600 words.

ARTICLE STRUCTURE:
1. Engaging introduction
2. Product overview
3. Key features and benefits
4. Who this product is suitable for
5. Reasons to consider the product
6. Natural conclusion and call to action

OUTPUT:
Return a valid JSON object containing exactly:
{
  "seoTitle": "SEO title",
  "metaDescription": "SEO meta description",
  "blogMarkdown": "Complete Markdown blog post"
}

Return only JSON.
`;

  const result = await generateStructured<BlogContent>(
    prompt,
    blogSchema
  );

  if (
    !result.seoTitle?.trim() ||
    !result.metaDescription?.trim() ||
    !result.blogMarkdown?.trim()
  ) {
    throw new Error("AI returned incomplete blog content.");
  }

  return {
    seoTitle: result.seoTitle.trim().slice(0, 59),
    metaDescription: result.metaDescription.trim().slice(0, 154),
    blogMarkdown: result.blogMarkdown.trim(),
  };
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
  const prompt = `
You are a professional social media marketing strategist.

Create original, platform-specific social media content for the following product.

PRODUCT DETAILS:
Product name: ${campaign.productName}
Description: ${campaign.description}
Price: ${campaign.price ?? "Not provided"}
Target audience: ${analysis.targetAudience}
Selling points: ${analysis.sellingPoints.join("; ")}
Brand tone: ${analysis.toneGuidance}

GLOBAL RULES:
- Each platform must have a different writing style.
- Maintain consistent product facts across all platforms.
- Avoid repetitive, robotic, or generic marketing language.
- Do not invent discounts, offers, reviews, certifications, or product claims.
- Do not invent links, phone numbers, or brand handles.
- Use the language of the product description.
- Mention the price only if provided.
- Include a relevant call to action.
- Return only valid JSON.

PLATFORM 1: X (TWITTER)
- Maximum 280 characters including hashtags.
- Use a strong opening hook.
- Focus on one compelling benefit.
- Keep the writing short, clear, and engaging.
- Use at most 2 relevant hashtags.
- Avoid unnecessary emojis.

PLATFORM 2: LINKEDIN
- Write approximately 100-160 words.
- Use a professional but conversational tone.
- Start with an attention-grabbing opening.
- Explain the product's practical value.
- Include short paragraphs for readability.
- Highlight relevant benefits without exaggeration.
- Finish with a natural call to action.
- Use no more than 3 relevant hashtags.

PLATFORM 3: INSTAGRAM
- Write an engaging caption of approximately 60-120 words.
- Begin with an interesting hook.
- Explain the product's most attractive benefits.
- Use natural, friendly language.
- Use emojis sparingly when appropriate.
- End with a call to action.
- Include 5-8 relevant hashtags at the end of the caption.
- Keep the caption below 2200 characters.

HASHTAGS:
- Generate 5-8 relevant Instagram hashtags.
- Return hashtags separately without the # symbol.
- Avoid irrelevant or misleading trending hashtags.
- Prefer product, audience, and niche-specific tags.

OUTPUT FORMAT:
{
  "xPost": "Complete X post",
  "linkedinPost": "Complete LinkedIn post",
  "instagramCaption": "Instagram caption without hashtags",
  "hashtags": ["hashtag1", "hashtag2"]
}

IMPORTANT:
The instagramCaption field must not include hashtags.
Hashtags will be appended automatically by the application.

Return only JSON.
`;

  const result = await generateStructured<SocialContent>(
    prompt,
    socialSchema
  );

  if (
    !result.xPost?.trim() ||
    !result.linkedinPost?.trim() ||
    !result.instagramCaption?.trim()
  ) {
    throw new Error("AI returned incomplete social content.");
  }

  const hashtags = Array.isArray(result.hashtags)
    ? Array.from(
      new Set(
        result.hashtags
          .filter((tag): tag is string => typeof tag === "string")
          .map((tag) =>
            tag.trim().replace(/^#+/, "").replace(/\s+/g, "")
          )
          .filter(Boolean)
      )
    ).slice(0, 8)
    : [];

  const hashtagText = hashtags.map((tag) => `#${tag}`).join(" ");

  const instagramBase = result.instagramCaption
    .trim()
    .replace(/(?:\s|^)#[\p{L}\p{N}_]+/gu, "")
    .trim();

  const availableCaptionLength =
    2200 - hashtagText.length - (hashtagText ? 2 : 0);

  const instagramCaption = [
    instagramBase.slice(0, availableCaptionLength).trim(),
    hashtagText,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    xPost: result.xPost.trim().slice(0, 280),
    linkedinPost: result.linkedinPost.trim(),
    instagramCaption,
    hashtags,
  };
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