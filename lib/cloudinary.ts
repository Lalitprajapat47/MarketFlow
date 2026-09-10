// Server-side upload of AI-generated images to Cloudinary.
// Reuses the same unsigned upload preset set up in Phase 2 for
// browser uploads — Cloudinary's unsigned upload endpoint also
// accepts a base64 data URI as the `file` field, so no extra
// server-only API secret is needed here.

export async function uploadBase64Image(
  base64: string,
  mimeType: string
): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary isn't configured — add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env"
    );
  }

  const formData = new FormData();
  formData.append("file", `data:${mimeType};base64,${base64}`);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "marketflow-ai/generated");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }

  return data.secure_url as string;
}
