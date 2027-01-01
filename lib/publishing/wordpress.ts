import type { SocialAccount } from "@prisma/client";
import { requestWordPressApi } from "@/lib/security/wordpress-url";
import { decryptSecret } from "@/lib/security/secrets";

// WordPress Application Passwords are sent only to a validated, public HTTPS
// endpoint. The shared request helper pins the resolved public IP and rejects
// redirects so credentials cannot be forwarded to an unvalidated host.
export async function publishToWordPress(
  account: SocialAccount,
  title: string,
  content: string
) {
  const meta = account.meta as { siteUrl?: string; username?: string } | null;
  if (!meta?.siteUrl || !meta?.username) {
    throw new Error("Missing WordPress site details — try reconnecting the account.");
  }

  const basicAuth = Buffer.from(`${meta.username}:${decryptSecret(account.accessToken)}`).toString(
    "base64"
  );

  const response = await requestWordPressApi(
    meta.siteUrl,
    "/wp-json/wp/v2/posts",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, content, status: "publish" }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `WordPress publish failed (${response.status}): ${response.text.slice(0, 300)}`
    );
  }
}
