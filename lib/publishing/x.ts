import type { SocialAccount } from "@prisma/client";

// X API v2. NOTE: as of the 2023 pricing overhaul, POSTING requires a
// paid "Basic" tier ($100/month) — there is no free tier for creating
// posts, only for reading. This function is correct and will work the
// moment the app's X Developer account is on a paid tier; see the
// README for the honest cost breakdown.
export async function publishToX(account: SocialAccount, text: string) {
  const res = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${account.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`X publish failed (${res.status}): ${body.slice(0, 300)}`);
  }
}
