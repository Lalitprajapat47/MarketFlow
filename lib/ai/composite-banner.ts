// Composites a background-removed product cutout onto a clean,
// branded studio background — pure deterministic image processing
// with `sharp`, no AI involved. Same input always produces the same
// layout, so this never "hallucinates" a different product.

import sharp from "sharp";

const SIZE = 1024;

export async function compositeBanner(cutoutBuffer: Buffer): Promise<Buffer> {
  // Dark, premium gradient background in the app's own brand navy —
  // matches the rest of MarketFlow AI's visual identity (same colors
  // as the pitch deck and dashboard sidebar) instead of a plain studio
  // white, for a more "ad creative" look.
  const gradientSvg = `
    <svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg" cx="50%" cy="38%" r="75%">
          <stop offset="0%" stop-color="#1B2A4A"/>
          <stop offset="100%" stop-color="#121C33"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
    </svg>
  `;

  // Shrink the cutout to leave padding around it, preserving aspect
  // ratio and transparency.
  const padding = Math.round(SIZE * 0.14);
  const targetSize = SIZE - padding * 2;

  const resizedCutout = await sharp(cutoutBuffer)
    .resize(targetSize, targetSize, { fit: "inside", withoutEnlargement: false })
    .toBuffer();

  const meta = await sharp(resizedCutout).metadata();
  const productW = meta.width || targetSize;
  const productH = meta.height || targetSize;
  const left = Math.round((SIZE - productW) / 2);
  const top = Math.round((SIZE - productH) / 2);

  // A soft elliptical glow beneath the product for depth, like a
  // studio floor reflection — purely decorative, rendered once as SVG.
  const shadowCx = SIZE / 2;
  const shadowCy = top + productH * 0.92;
  const shadowRx = productW * 0.42;
  const shadowRy = productH * 0.07;
  const shadowSvg = `
    <svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="${shadowCx}" cy="${shadowCy}" rx="${shadowRx}" ry="${shadowRy}" fill="url(#shadow)"/>
    </svg>
  `;

  return sharp(Buffer.from(gradientSvg))
    .composite([
      { input: Buffer.from(shadowSvg), left: 0, top: 0 },
      { input: resizedCutout, left, top },
    ])
    .png()
    .toBuffer();
}