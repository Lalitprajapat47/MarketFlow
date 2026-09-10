import type { SocialAccount } from "@prisma/client";

// Self-hosted WordPress REST API using an Application Password —
// a username + auto-generated password created in WP Admin under
// Users → Profile → Application Passwords. No OAuth app registration
// or approval process needed, unlike LinkedIn and X.
export async function publishToWordPress(
  account: SocialAccount,
  title: string,
  content: string
) {
  const meta = account.meta as { siteUrl?: string; username?: string } | null;
  if (!meta?.siteUrl || !meta?.username) {
    throw new Error("Missing WordPress site details — try reconnecting the account.");
  }

  const basicAuth = Buffer.from(`${meta.username}:${account.accessToken}`).toString(
    "base64"
  );

  const res = await fetch(`${meta.siteUrl}/wp-json/wp/v2/posts`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, content, status: "publish" }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`WordPress publish failed (${res.status}): ${body.slice(0, 300)}`);
  }
}
