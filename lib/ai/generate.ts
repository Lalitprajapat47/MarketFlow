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
  const prompt = `
You are a product marketing analyst.

Analyze the product using ONLY the information explicitly supplied below.

PRODUCT NAME: ${campaign.productName}
PRODUCT DESCRIPTION: ${campaign.description}
PRICE: ${campaign.price ?? "Not specified"}
TARGET AUDIENCE: ${campaign.audience || "Not specified"}
TONE: ${campaign.tone}

STRICT FACT RULES:
- Never use your general knowledge to add product features.
- Never assume specifications, technologies, materials, certifications or performance.
- Do not invent features based on the product category.
- Every selling point must be directly supported by the product description.
- If information is limited, return fewer selling points rather than inventing details.
- Audience and tone may be inferred, but product facts may not.

Return exactly:
{
  "targetAudience": "One sentence",
  "sellingPoints": ["Fact supported by description"],
  "toneGuidance": "One sentence"
}

Return valid JSON only.
`;

  const result = await generateStructured<ProductAnalysis>(
    prompt,
    analysisSchema
  );

  return {
    targetAudience: result.targetAudience || "General audience",
    sellingPoints: Array.isArray(result.sellingPoints)
      ? result.sellingPoints.filter(
        (point): point is string =>
          typeof point === "string" && point.trim().length > 0
      ).slice(0, 5)
      : [],
    toneGuidance: result.toneGuidance || "Clear and professional",
  };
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
You are an experienced SEO content writer.

Write a useful WordPress blog using ONLY these verified product details.

PRODUCT NAME: ${campaign.productName}
PRODUCT DESCRIPTION: ${campaign.description}
PRICE: ${campaign.price ?? "Not provided"}

AUDIENCE: ${analysis.targetAudience}
TONE: ${analysis.toneGuidance}

IMPORTANT FACTUAL RULES:
- The product description is the ONLY source of product facts.
- Do not add features from your general knowledge.
- Do not assume that this product has any technology, specification,
  accessory, connectivity, material or certification.
- Never invent Dolby Atmos, Bluetooth, Wi-Fi, HDMI, battery,
  warranty, reviews, ratings or performance figures unless explicitly
  mentioned in the product description.
- Do not turn assumptions into facts.
- If the description contains only a few details, write a shorter,
  honest article based on those details.
- Do not repeat unsupported claims to increase article length.
- Price must only be mentioned if provided.
- Do not invent discounts, guarantees, statistics or purchase links.

CONTENT:
- Natural, professional and engaging writing.
- SEO title under 60 characters.
- Meta description under 155 characters.
- Use Markdown headings.
- Include an introduction, product overview, benefits,
  suitable audience and conclusion.
- Target approximately 300-400 words, but factual accuracy is more important.

Return exactly this JSON:
{
  "seoTitle": "SEO title",
  "metaDescription": "Meta description",
  "blogMarkdown": "Complete Markdown article"
}

Return valid JSON only.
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

Create platform-specific marketing content using ONLY verified facts.

PRODUCT NAME: ${campaign.productName}
PRODUCT DESCRIPTION: ${campaign.description}
PRICE: ${campaign.price ?? "Not provided"}

AUDIENCE: ${analysis.targetAudience}
TONE: ${analysis.toneGuidance}

STRICT RULES:
- Product description is the only source of product facts.
- Never invent specifications, technologies or features.
- Never assume Dolby Atmos, Bluetooth, Wi-Fi, HDMI,
  battery, warranty, certifications or accessories.
- Never add unsupported performance claims.
- Do not use general product-category knowledge as product facts.
- If information is limited, write simple and honest marketing copy.
- Price only when provided.
- Do not invent offers, discounts, reviews or links.
- All platforms must contain consistent product facts.

X:
- Maximum 280 characters including hashtags.
- Short and engaging.
- Maximum 2 hashtags.

LINKEDIN:
- Approximately 80-130 words.
- Professional and conversational.
- Focus on verified product benefits.

INSTAGRAM:
- Approximately 60-100 words.
- Friendly and engaging.
- 5-8 relevant hashtags.
- Maximum 2200 characters.

Return exactly:
{
  "xPost": "X post",
  "linkedinPost": "LinkedIn post",
  "instagramCaption": "Instagram caption without hashtags",
  "hashtags": ["hashtag1", "hashtag2"]
}

Return valid JSON only.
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
          .map((tag) => tag.trim().replace(/^#+/, "").replace(/\s+/g, ""))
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