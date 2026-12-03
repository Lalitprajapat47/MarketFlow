
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, RefreshCw, Loader2 } from "lucide-react";
import { generateCampaignContent } from "@/app/dashboard/campaigns/generate-actions";

type ProgressEvent = {
  step: string;
  label?: string;
};

export function GenerateContentButton({
  campaignId,
  hasContent,
  initialStatus,
}: {
  campaignId: string;
  hasContent: boolean;
  initialStatus?: string;
}) {
  const router = useRouter();

  const [isRunning, setIsRunning] = useState(
    initialStatus === "QUEUED" || initialStatus === "GENERATING"
  );

  const [statusLabel, setStatusLabel] = useState<string | null>(
    initialStatus === "QUEUED"
      ? "Waiting in queue…"
      : initialStatus === "GENERATING"
        ? "Generating…"
        : null
  );

  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (initialStatus !== "QUEUED" && initialStatus !== "GENERATING") {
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
        setError(data.label || "Content generation failed.");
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

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [campaignId, initialStatus, router]);

  async function handleClick() {
    setError(null);
    setIsRunning(true);
    setStatusLabel("Queuing job…");

    try {
      await generateCampaignContent(campaignId);
    } catch (err) {
      setIsRunning(false);
      setStatusLabel(null);
      setError(
        err instanceof Error ? err.message : "Failed to queue job."
      );
      return;
    }

    // Start listening only after the job has been queued.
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
        setError(data.label || "Content generation failed.");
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
        className="flex items-center gap-2 rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        {isRunning ? (
          <Loader2 size={16} className="animate-spin" />
        ) : hasContent ? (
          <RefreshCw size={16} />
        ) : (
          <Sparkles size={16} />
        )}

        {isRunning
          ? "Generating…"
          : hasContent
            ? "Regenerate content"
            : "Generate content"}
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
