import type { SocialAccount } from "@prisma/client";

// LinkedIn's current Posts API (replaced the older ugcPosts endpoint).
// Docs: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api
//
// IMPORTANT: every /rest/ call must carry a LinkedIn-Version header in
// YYYYMM format. LinkedIn ships a new version every month and retires each
// one roughly a year later; a retired (or not-yet-released) version gets
// "426 NONEXISTENT_VERSION". That's why the version is read from
// LINKEDIN_API_VERSION instead of being hardcoded — bump it at least once
// a year. Active versions: https://learn.microsoft.com/en-us/linkedin/marketing/versioning
const DEFAULT_LINKEDIN_VERSION = "202610";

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
      "LinkedIn-Version": process.env.LINKEDIN_API_VERSION || DEFAULT_LINKEDIN_VERSION,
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
    const hint =
      res.status === 426
        ? " — the LinkedIn-Version header is no longer active. Set LINKEDIN_API_VERSION in .env to a current YYYYMM version and restart the publisher"
        : "";
    throw new Error(
      `LinkedIn publish failed (${res.status})${hint}: ${body.slice(0, 300)}`
    );
  }
}