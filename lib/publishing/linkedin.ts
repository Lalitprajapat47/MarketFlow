import type { SocialAccount } from "@prisma/client";

// LinkedIn's current Posts API (replaced the older ugcPosts endpoint).
// Docs: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api
export async function publishToLinkedIn(account: SocialAccount, text: string) {
  const meta = account.meta as { authorUrn?: string } | null;
  if (!meta?.authorUrn) {
    throw new Error("Missing LinkedIn author URN — try reconnecting the account.");
  }

  const res = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${account.accessToken}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": "202401",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author: meta.authorUrn,
      commentary: text,
      visibility: "PUBLIC",
      distribution: {
        feedDistribution: "MAIN_FEED",
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`LinkedIn publish failed (${res.status}): ${body.slice(0, 300)}`);
  }
}
