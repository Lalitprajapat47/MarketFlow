// Composites a background-removed product cutout onto a clean,
// branded studio background — pure deterministic image processing
// with `sharp`, no AI involved. Same input always produces the same
// layout, so this never "hallucinates" a different product.

import sharp from "sharp";

const SIZE = 1024;

export async function compositeBanner(cutoutBuffer: Buffer): Promise<Buffer> {
  // Soft gradient background in the app's own brand colors.
  const gradientSvg = `
    <svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F5F6FA"/>
          <stop offset="100%" stop-color="#E3E6EF"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
    </svg>
  `;

  const background = sharp(Buffer.from(gradientSvg)).png();

  // Shrink the cutout to leave padding around it, preserving aspect
  // ratio and transparency.
  const padding = Math.round(SIZE * 0.14);
  const targetSize = SIZE - padding * 2;

  const resizedCutout = await sharp(cutoutBuffer)
    .resize(targetSize, targetSize, { fit: "inside", withoutEnlargement: false })
    .toBuffer();

  const meta = await sharp(resizedCutout).metadata();
  const left = Math.round((SIZE - (meta.width || targetSize)) / 2);
  const top = Math.round((SIZE - (meta.height || targetSize)) / 2);

  return background
    .composite([{ input: resizedCutout, left, top }])
    .png()
    .toBuffer();
}