
"use client";

import { useMemo, useState } from "react";
import { schedulePost } from "@/app/dashboard/scheduler/actions";

type CampaignOption = {
  id: string;
  productName: string;
  content: {
    blogMarkdown: string | null;
    xPost: string | null;
    linkedinPost: string | null;
    instagramCaption: string | null;
  } | null;
};

const PLATFORM_LABELS: Record<string, string> = {
  LINKEDIN: "LinkedIn",
  X: "X",
  WORDPRESS: "WordPress",
  INSTAGRAM: "Instagram",
};

function defaultContentFor(
  campaign: CampaignOption | undefined,
  platform: string
) {
  if (!campaign?.content) return "";

  if (platform === "X") return campaign.content.xPost ?? "";
  if (platform === "LINKEDIN") return campaign.content.linkedinPost ?? "";
  if (platform === "WORDPRESS") return campaign.content.blogMarkdown ?? "";
  if (platform === "INSTAGRAM") return campaign.content.instagramCaption ?? "";

  return "";
}

export function ScheduleForm({
  campaigns,
  connectedPlatforms,
}: {
  campaigns: CampaignOption[];
  connectedPlatforms: string[];
}) {
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [platform, setPlatform] = useState(connectedPlatforms[0] ?? "");
  const [content, setContent] = useState(() =>
    defaultContentFor(campaigns[0], connectedPlatforms[0] ?? "")
  );
  const [error, setError] = useState<string | null>(null);

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === campaignId),
    [campaigns, campaignId]
  );

  function updateSelection(nextCampaignId: string, nextPlatform: string) {
    setCampaignId(nextCampaignId);
    setPlatform(nextPlatform);

    const campaign = campaigns.find((c) => c.id === nextCampaignId);
    setContent(defaultContentFor(campaign, nextPlatform));
  }

  async function handleSubmit(formData: FormData) {
    setError(null);

    try {
      await schedulePost(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule.");
    }
  }

  if (campaigns.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-white p-6 text-center text-sm text-muted">
        No campaigns with generated content yet. Generate content for a
        campaign first, then come back here to schedule it.
      </p>
    );
  }

  if (connectedPlatforms.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-white p-6 text-center text-sm text-muted">
        No platforms connected yet. Go to{" "}
        <a href="/dashboard/integrations" className="font-medium text-coral">
          Integrations
        </a>{" "}
        and connect at least one account first.
      </p>
    );
  }

  return (
    <form
      action={handleSubmit}
      className="space-y-5 rounded-2xl border border-border bg-white p-6"
    >
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Campaign
        </label>

        <select
          name="campaignId"
          value={campaignId}
          onChange={(e) => updateSelection(e.target.value, platform)}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        >
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.productName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Platform
        </label>

        <select
          name="platform"
          value={platform}
          onChange={(e) => updateSelection(campaignId, e.target.value)}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        >
          {connectedPlatforms.map((p) => (
            <option key={p} value={p}>
              {PLATFORM_LABELS[p] ?? p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Content
        </label>

        <textarea
          name="content"
          required
          rows={platform === "WORDPRESS" ? 10 : 4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        />

        <p className="mt-1 text-xs text-muted-light">
          Pre-filled from the generated{" "}
          {platform === "WORDPRESS"
            ? "blog"
            : platform === "INSTAGRAM"
              ? "Instagram caption"
              : "social"}{" "}
          copy for {selectedCampaign?.productName} — feel free to edit it.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Publish at
        </label>

        <input
          name="scheduledAt"
          type="datetime-local"
          required
          className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-coral-soft px-3 py-2 text-sm text-coral">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-lg bg-coral py-2.5 text-sm font-semibold text-white hover:opacity-90"
      >
        Schedule post
      </button>
    </form>
  );
}
