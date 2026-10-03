// Thin wrapper around the Gemini API's generateContent endpoint,
// using structured JSON output (responseSchema) so callers get
// back a typed object instead of having to parse free-form text.
//
// Docs: https://ai.google.dev/gemini-api/docs/structured-output
//
// The model name is configurable because Google retires/renames Gemini
// models fairly often — if GEMINI_MODEL stops working, check
// https://ai.google.dev/gemini-api/docs/models for the current name.

const DEFAULT_MODEL = "gemini-2.5-flash";

export class GeminiError extends Error {}

export async function generateJSON<T>(
  prompt: string,
  schema: Record<string, unknown>
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError(
      "GEMINI_API_KEY is not set. Add it to .env — get a free key at https://aistudio.google.com/apikey"
    );
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new GeminiError(
      `Gemini API request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new GeminiError("Gemini returned an empty response.");
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new GeminiError("Gemini did not return valid JSON.");
  }
}

// ------------------------------------------------------------
// Image generation ("Nano Banana" family of Gemini models).
// Uses a separate model from text generation — configurable for
// the same reason as DEFAULT_MODEL above.
// ------------------------------------------------------------

const DEFAULT_IMAGE_MODEL = "gemini-3.1-flash-image";

export type GeneratedImage = { base64: string; mimeType: string };

export async function generateImage(prompt: string): Promise<GeneratedImage> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError(
      "GEMINI_API_KEY is not set. Add it to .env — get a free key at https://aistudio.google.com/apikey"
    );
  }

  const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ["IMAGE"],
        imageConfig: { aspectRatio: "1:1" },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new GeminiError(
      `Gemini image request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find(
    (p: { inlineData?: { data?: string; mimeType?: string } }) =>
      p.inlineData?.data
  );

  if (!imagePart?.inlineData?.data) {
    throw new GeminiError("Gemini did not return an image.");
  }

  return {
    base64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || "image/png",
  };
}

// ------------------------------------------------------------
// Image EDITING — takes the user's own uploaded product photo and
// transforms it (background, lighting, polish) instead of generating
// an unrelated image from text alone. Same "Nano Banana" model family
// supports multimodal input: an image part + a text instruction.
// ------------------------------------------------------------

export async function editImage(
  inputBase64: string,
  inputMimeType: string,
  instructionPrompt: string
): Promise<GeneratedImage> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError(
      "GEMINI_API_KEY is not set. Add it to .env — get a free key at https://aistudio.google.com/apikey"
    );
  }

  const model = process.env.GEMINI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: inputMimeType, data: inputBase64 } },
            { text: instructionPrompt },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE"],
        imageConfig: { aspectRatio: "1:1" },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new GeminiError(
      `Gemini image-edit request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find(
    (p: { inlineData?: { data?: string; mimeType?: string } }) =>
      p.inlineData?.data
  );

  if (!imagePart?.inlineData?.data) {
    throw new GeminiError("Gemini did not return an edited image.");
  }

  return {
    base64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || "image/png",
  };
}