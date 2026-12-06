
import { request } from "node:https";
import { randomUUID } from "node:crypto";

// Server-side Cloudinary upload using native HTTPS.
// Uses IPv4 explicitly because native HTTPS connectivity was verified
// while Node's built-in fetch was timing out in the Docker container.

export async function uploadBase64Image(
  base64: string,
  mimeType: string
): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary isn't configured. Check CLOUDINARY cloud name and upload preset."
    );
  }

  const boundary = `----MarketFlow${randomUUID().replace(/-/g, "")}`;

  const fields: Array<[string, string]> = [
    ["file", `data:${mimeType};base64,${base64}`],
    ["upload_preset", uploadPreset],
    ["folder", "marketflow-ai/generated"],
  ];

  const parts = fields.map(([name, value]) =>
    Buffer.from(
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="${name}"\r\n\r\n` +
      `${value}\r\n`
    )
  );

  const closing = Buffer.from(`--${boundary}--\r\n`);
  const body = Buffer.concat([...parts, closing]);

  const path =
    `/v1_1/${encodeURIComponent(cloudName)}/image/upload`;

  return new Promise<string>((resolve, reject) => {
    const req = request(
      {
        hostname: "api.cloudinary.com",
        path,
        method: "POST",
        family: 4,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          "Content-Length": body.length,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];

        res.on("data", (chunk: Buffer | string) => {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
          );
        });

        res.on("end", () => {
          const responseText = Buffer.concat(chunks).toString("utf8");
          const status = res.statusCode ?? 0;

          let data: {
            secure_url?: string;
            error?: { message?: string };
          };

          try {
            data = JSON.parse(responseText);
          } catch {
            reject(
              new Error(
                `Cloudinary returned an invalid response (${status}): ${responseText.slice(0, 300)}`
              )
            );
            return;
          }

          if (status < 200 || status >= 300) {
            reject(
              new Error(
                data.error?.message ||
                `Cloudinary upload failed (${status})`
              )
            );
            return;
          }

          if (!data.secure_url) {
            reject(
              new Error("Cloudinary upload succeeded without a secure URL.")
            );
            return;
          }

          resolve(data.secure_url);
        });

        res.on("error", reject);
      }
    );

    req.setTimeout(30000, () => {
      req.destroy(
        new Error("Cloudinary upload timed out after 30 seconds.")
      );
    });

    req.on("error", (error) => {
      reject(
        new Error(
          `Cloudinary HTTPS upload failed: ${error.message}`
        )
      );
    });

    req.end(body);
  });
}
