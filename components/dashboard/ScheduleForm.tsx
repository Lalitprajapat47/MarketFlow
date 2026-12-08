
"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CalendarClock,
  FileText,
  Globe,
  AlertCircle,
  Sparkles,
  LoaderCircle,
} from "lucide-react";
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

const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-navy focus:ring-2 focus:ring-navy/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-semibold text-navy";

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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);

  const selectedCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === campaignId),
    [campaigns, campaignId]
  );

  function updateSelection(nextCampaignId: string, nextPlatform: string) {
    setCampaignId(nextCampaignId);
    setPlatform(nextPlatform);

    const campaign = campaigns.find(
      (item) => item.id === nextCampaignId
    );

    setContent(defaultContentFor(campaign, nextPlatform));
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    const formData = new FormData(event.currentTarget);

    submittingRef.current = true;
    setError(null);
    setIsSubmitting(true);

    try {
      await schedulePost(formData);
    } catch (err) {
      // Next.js redirect uses a special error.
      // Let the framework handle navigation.
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        typeof err.digest === "string" &&
        err.digest.startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to schedule the post."
      );

      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (campaigns.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-background px-5 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
          <FileText size={24} />
        </div>

        <h3 className="mb-2 font-semibold text-navy">
          No campaigns available
        </h3>

        <p className="mb-5 max-w-sm text-sm leading-relaxed text-muted">
          Generate content for a campaign first. Your campaigns will appear
          here when they are ready for scheduling.
        </p>

        <Link
          href="/dashboard/campaigns"
          className="cursor-pointer rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark"
        >
          View campaigns
        </Link>
      </div>
    );
  }

  if (connectedPlatforms.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-background px-5 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-soft text-teal">
          <Globe size={24} />
        </div>

        <h3 className="mb-2 font-semibold text-navy">
          No platforms connected
        </h3>

        <p className="mb-5 max-w-sm text-sm leading-relaxed text-muted">
          Connect at least one social account before scheduling your posts.
        </p>

        <Link
          href="/dashboard/integrations"
          className="cursor-pointer rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark"
        >
          Go to integrations
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="min-w-0 space-y-6"
    >
      {/* Immediate submission feedback */}
      {isSubmitting && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-xl border border-coral/20 bg-coral-soft p-4"
        >
          <LoaderCircle
            size={20}
            className="shrink-0 animate-spin text-coral"
          />
          <div>
            <p className="text-sm font-semibold text-navy">
              Scheduling your post...
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Saving your post and preparing the publishing queue. Please
              don&apos;t close this page.
            </p>
          </div>
        </div>
      )}

      {/* Campaign */}
      <div>
        <label htmlFor="campaignId" className={labelClass}>
          Select campaign
        </label>

        <select
          id="campaignId"
          name="campaignId"
          required
          disabled={isSubmitting}
          value={campaignId}
          onChange={(event) =>
            updateSelection(event.target.value, platform)
          }
          className={inputClass}
        >
          {campaigns.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>
              {campaign.productName}
            </option>
          ))}
        </select>

        <p className="mt-1.5 text-xs text-muted-light">
          Choose the campaign whose generated content you want to publish.
        </p>
      </div>

      {/* Platform */}
      <div>
        <label htmlFor="platform" className={labelClass}>
          Publishing platform
        </label>

        <select
          id="platform"
          name="platform"
          required
          disabled={isSubmitting}
          value={platform}
          onChange={(event) =>
            updateSelection(campaignId, event.target.value)
          }
          className={inputClass}
        >
          {connectedPlatforms.map((item) => (
            <option key={item} value={item}>
              {PLATFORM_LABELS[item] ?? item}
            </option>
          ))}
        </select>

        <p className="mt-1.5 text-xs text-muted-light">
          Only your connected platforms are available.
        </p>
      </div>

      {/* Content */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="content" className={labelClass}>
            Post content
          </label>

          <span className="shrink-0 text-xs text-muted-light">
            {content.length} characters
          </span>
        </div>

        <textarea
          id="content"
          name="content"
          required
          rows={platform === "WORDPRESS" ? 14 : 6}
          disabled={isSubmitting}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className={`${inputClass} resize-y leading-relaxed`}
          placeholder="Your generated content will appear here..."
        />

        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted-light">
          <Sparkles size={13} className="mt-0.5 shrink-0 text-coral" />
          <span>
            Pre-filled from the generated{" "}
            {platform === "WORDPRESS"
              ? "blog"
              : platform === "INSTAGRAM"
                ? "Instagram caption"
                : "social"}{" "}
            content for {selectedCampaign?.productName}. You can edit it
            before scheduling.
          </span>
        </p>
      </div>

      {/* Schedule Date */}
      <div>
        <label htmlFor="scheduledAt" className={labelClass}>
          Publish date and time
        </label>

        <input
          id="scheduledAt"
          name="scheduledAt"
          type="datetime-local"
          required
          disabled={isSubmitting}
          className={inputClass}
        />

        <p className="mt-1.5 text-xs text-muted-light">
          Select when you want this post to be published.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-coral/20 bg-coral-soft p-3.5"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-coral" />
          <p className="break-words text-sm leading-relaxed text-coral">
            {error}
          </p>
        </div>
      )}

      {/* Submit */}
      <div className="border-t border-border pt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-coral px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Scheduling...
            </>
          ) : (
            <>
              <CalendarClock size={17} />
              Schedule post
            </>
          )}
        </button>

        <p className="mt-3 text-center text-xs text-muted-light">
          {isSubmitting
            ? "Please wait while your post is being saved..."
            : "Your post will be published automatically at the selected time."}
        </p>
      </div>
    </form>
  );
}
