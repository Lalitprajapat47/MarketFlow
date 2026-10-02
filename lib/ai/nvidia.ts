// Alternative text-generation provider using NVIDIA's free NIM API
// (build.nvidia.com), which exposes an OpenAI-compatible
// /v1/chat/completions endpoint for Nemotron and other models.
//
// Unlike Gemini's responseSchema, NVIDIA's json_object mode only
// guarantees *valid JSON back*, not that it matches a specific shape —
// so the prompt itself (already written in lib/ai/generate.ts) has to
// describe the fields clearly, and we defensively strip markdown code
// fences in case the model wraps its answer in ```json anyway.

const DEFAULT_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";

export class NvidiaError extends Error {}

export async function generateJSON<T>(prompt: string): Promise<T> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new NvidiaError(
      "NVIDIA_API_KEY is not set. Add it to .env — get a free key at https://build.nvidia.com"
    );
  }

  const model = process.env.NVIDIA_MODEL || DEFAULT_MODEL;

  const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You respond with ONLY a single valid JSON object. No markdown code fences, no commentary before or after.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new NvidiaError(
      `NVIDIA API request failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  const data = await res.json();
  const text: string | undefined = data?.choices?.[0]?.message?.content;

  if (!text) {
    throw new NvidiaError("NVIDIA returned an empty response.");
  }

  // Defensive cleanup in case the model ignores the "no fences" instruction.
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/```\s*$/, "");

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new NvidiaError("NVIDIA did not return valid JSON.");
  }
}