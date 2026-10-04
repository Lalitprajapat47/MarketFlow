// Calls Poof.bg's background-removal API on the user's own uploaded
// product photo. Unlike generative image models, this is a detection
// task, not a generation task — it always returns a cutout of the
// SAME product that was uploaded, never a different/unrelated image.
// Free tier: 100 credits/month, no card. https://poof.bg

export async function removeBackground(imageUrl: string): Promise<Buffer> {
  const apiKey = process.env.POOF_API_KEY;
  if (!apiKey) {
    throw new Error(
      "POOF_API_KEY is not set. Add it to .env — get a free key at https://dash.poof.bg/auth/sign-up"
    );
  }

  const imgRes = await fetch(imageUrl);
  if (!imgRes.ok) {
    throw new Error(`Failed to fetch uploaded product image (${imgRes.status})`);
  }
  const imgBuffer = Buffer.from(await imgRes.arrayBuffer());
  const contentType = imgRes.headers.get("content-type") || "image/jpeg";

  const formData = new FormData();
  formData.append("image_file", new Blob([imgBuffer], { type: contentType }), "image.jpg");

  const res = await fetch("https://api.poof.bg/v1/remove", {
    method: "POST",
    headers: { "x-api-key": apiKey },
    body: formData,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Background removal failed (${res.status}): ${body.slice(0, 300)}`
    );
  }

  return Buffer.from(await res.arrayBuffer());
}