"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import { regenerateCampaignImage } from "@/app/dashboard/campaigns/generate-actions";

type ProgressEvent = { step: string; label?: string };

// A lighter-weight sibling to GenerateContentButton — only touches the
// banner image, so retrying a flaky image call doesn't also re-spend
// API quota rewriting blog/social copy that was already fine.
export function RegenerateImageButton({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  async function handleClick() {
    setError(null);
    setIsRunning(true);
    setStatusLabel("Queuing job…");

    try {
      await regenerateCampaignImage(campaignId);
    } catch (err) {
      setIsRunning(false);
      setStatusLabel(null);
      setError(err instanceof Error ? err.message : "Failed to queue job.");
      return;
    }

    const es = new EventSource(`/api/campaigns/${campaignId}/events`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      const data: ProgressEvent = JSON.parse(event.data);
      if (data.step === "connected") return;

      if (data.step === "done") {
        setStatusLabel(null);
        setIsRunning(false);
        es.close();
        router.refresh();
        return;
      }

      if (data.step === "failed") {
        setError(data.label || "Image regeneration failed.");
        setStatusLabel(null);
        setIsRunning(false);
        es.close();
        router.refresh();
        return;
      }

      setStatusLabel(data.label ?? data.step);
    };

    es.onerror = () => {
      setIsRunning(false);
      es.close();
    };
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={isRunning}
        className="flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-background disabled:opacity-60"
      >
        {isRunning ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <ImageIcon size={16} />
        )}
        {isRunning ? "Regenerating…" : "Regenerate image only"}
      </button>
      {statusLabel && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-light">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" />
          {statusLabel}
        </p>
      )}
      {error && (
        <p className="mt-2 rounded-lg bg-coral-soft px-3 py-2 text-xs text-coral">
          {error}
        </p>
      )}
    </div>
  );
}