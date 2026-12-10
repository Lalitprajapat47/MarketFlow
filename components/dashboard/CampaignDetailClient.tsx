"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Pencil,
  Hash,
  Sparkles,
  FileText,
  ImageIcon,
  Users,
  IndianRupee,
  Volume2,
  Calendar,
  Share2,
  Download,
  CalendarClock,
  AlertTriangle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { DeleteCampaignButton } from "@/components/dashboard/DeleteCampaignButton";
import { GenerateContentButton } from "@/components/dashboard/GenerateContentButton";
import { RegenerateImageButton } from "@/components/dashboard/RegenerateImageButton";
import { CopyButton } from "@/components/dashboard/CopyButton";
import {
  generateCampaignContent,
  regenerateCampaignImage,
} from "@/app/dashboard/campaigns/generate-actions";

export type SerializedCampaign = {
  id: string;
  productName: string;
  description: string;
  price: number | null;
  audience: string | null;
  tone: string;
  imageUrl: string | null;
  status: string;
  createdAtLabel: string;
  updatedAt: string;
};

export type SerializedCampaignContent = {
  id: string;
  campaignId: string;
  seoTitle: string | null;
  metaDescription: string | null;
  blogMarkdown: string | null;
  xPost: string | null;
  linkedinPost: string | null;
  instagramCaption: string | null;
  hashtags: string[];
  generatedImageUrl: string | null;
  updatedAt: string;
};

type ProgressEvent = {
  step: string;
  status?: string;
  label?: string;
  warning?: string;
  imageOnly?: boolean;
  generatedImageUrl?: string;
};

type GenerationMode = "full" | "image";

type ApiCampaignResponse = {
  campaign: {
    id: string;
    productName: string;
    description: string;
    price: number | null;
    audience: string | null;
    tone: string;
    imageUrl: string | null;
    status: string;
    updatedAt: string;
  };
  content: SerializedCampaignContent | null;
};

const statusConfig: Record<
  string,
  { badge: string; dot: string; pulse?: boolean }
> = {
  DRAFT: {
    badge: "bg-surface-subtle text-muted border border-border",
    dot: "bg-muted-light",
  },
  QUEUED: {
    badge: "bg-coral-soft text-coral",
    dot: "bg-coral",
    pulse: true,
  },
  GENERATING: {
    badge: "bg-coral-soft text-coral",
    dot: "bg-coral",
    pulse: true,
  },
  READY: {
    badge: "bg-teal-soft text-teal",
    dot: "bg-teal",
  },
  FAILED: {
    badge: "bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
};

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_DURATION_MS = 5 * 60 * 1000;

export function CampaignDetailClient({
  initialCampaign,
  initialContent,
}: {
  initialCampaign: SerializedCampaign;
  initialContent: SerializedCampaignContent | null;
}) {
  const router = useRouter();

  const [campaign, setCampaign] = useState<SerializedCampaign>(initialCampaign);
  const [content, setContent] = useState<SerializedCampaignContent | null>(
    initialContent
  );

  const initiallyActive =
    initialCampaign.status === "QUEUED" ||
    initialCampaign.status === "GENERATING";

  const [activeMode, setActiveMode] = useState<GenerationMode | null>(
    initiallyActive ? "full" : null
  );
  const [statusLabel, setStatusLabel] = useState<string | null>(
    initialCampaign.status === "QUEUED"
      ? "Waiting in queue…"
      : initialCampaign.status === "GENERATING"
        ? "Generating campaign content…"
        : null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollStartedAtRef = useRef<number>(0);
  const isTrackingRef = useRef<boolean>(false);
  const inFlightActionRef = useRef<boolean>(false);
  const baselineImageUrlRef = useRef<string | null>(
    initialContent?.generatedImageUrl ?? null
  );
  const baselineContentUpdatedAtRef = useRef<string | null>(
    initialContent?.updatedAt ?? null
  );
  const isMountedRef = useRef<boolean>(true);

  const isRunning = activeMode !== null;

  const stopTracking = useCallback(() => {
    isTrackingRef.current = false;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const fetchAuthoritativeCampaign =
    useCallback(async (): Promise<ApiCampaignResponse | null> => {
      try {
        const res = await fetch(`/api/campaigns/${campaign.id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) return null;
        return (await res.json()) as ApiCampaignResponse;
      } catch {
        return null;
      }
    }, [campaign.id]);

  const syncCompletedState = useCallback(
    async (
      mode: GenerationMode,
      options?: { warning?: string; prefetched?: ApiCampaignResponse | null }
    ) => {
      stopTracking();

      const fresh =
        options?.prefetched ?? (await fetchAuthoritativeCampaign());

      if (!isMountedRef.current) return;

      if (fresh) {
        setCampaign((prev) => ({
          ...prev,
          ...fresh.campaign,
          createdAtLabel: prev.createdAtLabel,
        }));

        if (mode === "image") {
          // Image-only regeneration updates only image metadata without replacing existing text.
          setContent((prev) => {
            if (!prev) return fresh.content;
            if (!fresh.content) return prev;
            return {
              ...prev,
              generatedImageUrl: fresh.content.generatedImageUrl,
              updatedAt: fresh.content.updatedAt,
            };
          });
        } else {
          setContent(fresh.content);
        }
      }

      setActiveMode(null);
      setStatusLabel(null);
      setErrorMessage(null);

      const effectiveWarning =
        options?.warning ??
        (mode === "full" && fresh?.content && !fresh.content.generatedImageUrl
          ? 'Campaign copy is ready, but the marketing banner could not be generated right now. You can retry with "Regenerate image only".'
          : null);

      if (effectiveWarning) {
        setWarningMessage(effectiveWarning);
        toast.warning(effectiveWarning);
      } else {
        setWarningMessage(null);
        toast.success(
          mode === "image"
            ? "Marketing banner updated!"
            : "Campaign content generated!"
        );
      }

      router.refresh();
    },
    [fetchAuthoritativeCampaign, router, stopTracking]
  );

  const handleFailureState = useCallback(
    async (message: string, mode: GenerationMode) => {
      stopTracking();

      const fresh = await fetchAuthoritativeCampaign();
      if (!isMountedRef.current) return;

      if (fresh) {
        setCampaign((prev) => ({
          ...prev,
          ...fresh.campaign,
          createdAtLabel: prev.createdAtLabel,
        }));
      } else if (mode === "full") {
        setCampaign((prev) => ({ ...prev, status: "FAILED" }));
      }

      setActiveMode(null);
      setStatusLabel(null);

      if (mode === "image") {
        setWarningMessage(message);
        toast.warning(message);
      } else {
        setErrorMessage(message);
        toast.error(message);
      }

      router.refresh();
    },
    [fetchAuthoritativeCampaign, router, stopTracking]
  );

  const startFallbackPolling = useCallback(
    (mode: GenerationMode) => {
      if (pollTimerRef.current) return;

      isTrackingRef.current = true;
      pollStartedAtRef.current = Date.now();
      setStatusLabel((prev) =>
        prev ? `${prev} (checking status…)` : "Checking generation status…"
      );

      const pollOnce = async () => {
        if (!isMountedRef.current || !isTrackingRef.current) {
          stopTracking();
          return;
        }

        if (Date.now() - pollStartedAtRef.current > MAX_POLL_DURATION_MS) {
          stopTracking();
          setActiveMode(null);
          setStatusLabel(null);
          const timeoutMsg =
            "Generation is taking longer than expected. Refresh in a moment to check status.";
          setWarningMessage(timeoutMsg);
          toast.warning(timeoutMsg);
          return;
        }

        const fresh = await fetchAuthoritativeCampaign();
        if (!isMountedRef.current || !isTrackingRef.current || !fresh) return;

        const dbStatus = fresh.campaign.status;

        if (dbStatus === "QUEUED") {
          setCampaign((prev) => ({ ...prev, status: "QUEUED" }));
          setStatusLabel("Waiting in queue…");
          return;
        }

        if (dbStatus === "GENERATING") {
          setCampaign((prev) => ({ ...prev, status: "GENERATING" }));
          setStatusLabel(
            mode === "image"
              ? "Regenerating banner image…"
              : "Generating campaign content…"
          );
          return;
        }

        if (dbStatus === "READY") {
          if (mode === "image") {
            const imageChanged =
              fresh.content?.generatedImageUrl !== baselineImageUrlRef.current ||
              fresh.content?.updatedAt !== baselineContentUpdatedAtRef.current;

            if (!imageChanged) {
              // Worker restored READY without replacing image (e.g. quota/429 on image-only job).
              await handleFailureState(
                "Banner image could not be regenerated right now. Your existing campaign content was kept.",
                "image"
              );
              return;
            }
          }

          await syncCompletedState(mode, { prefetched: fresh });
          return;
        }

        if (dbStatus === "FAILED") {
          await handleFailureState(
            mode === "image"
              ? "Banner image regeneration failed."
              : "Content generation failed. Please try again.",
            mode
          );
        }
      };

      void pollOnce();
      pollTimerRef.current = setInterval(() => {
        void pollOnce();
      }, POLL_INTERVAL_MS);
    },
    [
      fetchAuthoritativeCampaign,
      handleFailureState,
      stopTracking,
      syncCompletedState,
    ]
  );

  const openEventStream = useCallback(
    (mode: GenerationMode) => {
      stopTracking();
      isTrackingRef.current = true;

      const es = new EventSource(`/api/campaigns/${campaign.id}/events`);
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        if (!isMountedRef.current || !isTrackingRef.current) return;

        let data: ProgressEvent;
        try {
          data = JSON.parse(event.data) as ProgressEvent;
        } catch {
          return;
        }

        if (data.step === "connected") {
          return;
        }

        // Immediate post-subscribe DB sync catches jobs that finished before SSE subscribed.
        if (data.step === "sync") {
          if (data.status === "READY") {
            void syncCompletedState(mode);
          } else if (data.status === "FAILED") {
            void handleFailureState(
              mode === "image"
                ? "Banner image regeneration failed."
                : "Content generation failed.",
              mode
            );
          } else if (data.status === "GENERATING") {
            setCampaign((prev) => ({ ...prev, status: "GENERATING" }));
            setStatusLabel(
              mode === "image"
                ? "Regenerating banner image…"
                : "Generating campaign content…"
            );
          }
          return;
        }

        if (data.step === "done") {
          const eventMode: GenerationMode = data.imageOnly ? "image" : mode;
          void syncCompletedState(eventMode, { warning: data.warning });
          return;
        }

        if (data.step === "failed") {
          const eventMode: GenerationMode = data.imageOnly ? "image" : mode;
          void handleFailureState(
            data.label ||
              (eventMode === "image"
                ? "Banner image regeneration failed."
                : "Content generation failed."),
            eventMode
          );
          return;
        }

        // Live worker step progress (analyzing / generating / uploading).
        setCampaign((prev) =>
          prev.status === "GENERATING"
            ? prev
            : { ...prev, status: "GENERATING" }
        );
        setStatusLabel(data.label ?? data.step);
      };

      es.onerror = () => {
        if (!isMountedRef.current || !isTrackingRef.current) return;
        // Close broken SSE connection and switch seamlessly to authoritative polling.
        es.close();
        if (eventSourceRef.current === es) {
          eventSourceRef.current = null;
        }
        startFallbackPolling(mode);
      };
    },
    [
      campaign.id,
      handleFailureState,
      startFallbackPolling,
      stopTracking,
      syncCompletedState,
    ]
  );

  // Resume tracking automatically if the page loads while a job is already QUEUED/GENERATING.
  useEffect(() => {
    isMountedRef.current = true;

    if (
      initialCampaign.status === "QUEUED" ||
      initialCampaign.status === "GENERATING"
    ) {
      openEventStream("full");
    }

    return () => {
      isMountedRef.current = false;
      stopTracking();
    };
  }, [initialCampaign.status, openEventStream, stopTracking]);

  async function handleGenerateFull() {
    if (isRunning || inFlightActionRef.current) return;

    inFlightActionRef.current = true;
    setErrorMessage(null);
    setWarningMessage(null);
    baselineImageUrlRef.current = content?.generatedImageUrl ?? null;
    baselineContentUpdatedAtRef.current = content?.updatedAt ?? null;

    // Immediately show visible QUEUED state before server action completes.
    setActiveMode("full");
    setStatusLabel("Queuing campaign generation…");
    setCampaign((prev) => ({ ...prev, status: "QUEUED" }));

    try {
      const result = await generateCampaignContent(campaign.id);

      if (!isMountedRef.current) return;

      if (!result.ok) {
        if (result.alreadyRunning) {
          setStatusLabel("Generation already in progress…");
          openEventStream("full");
          return;
        }

        setActiveMode(null);
        setStatusLabel(null);
        setCampaign((prev) => ({
          ...prev,
          status: initialCampaign.status,
        }));
        setErrorMessage(result.error);
        toast.error(result.error);
        return;
      }

      setStatusLabel("Waiting in queue…");
      openEventStream("full");
    } catch (err) {
      if (!isMountedRef.current) return;
      const msg =
        err instanceof Error ? err.message : "Failed to queue generation job.";
      setActiveMode(null);
      setStatusLabel(null);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      inFlightActionRef.current = false;
    }
  }

  async function handleRegenerateImage() {
    if (isRunning || inFlightActionRef.current || !content) return;

    inFlightActionRef.current = true;
    setErrorMessage(null);
    setWarningMessage(null);
    baselineImageUrlRef.current = content.generatedImageUrl ?? null;
    baselineContentUpdatedAtRef.current = content.updatedAt;

    setActiveMode("image");
    setStatusLabel("Queuing banner regeneration…");
    setCampaign((prev) => ({ ...prev, status: "QUEUED" }));

    try {
      const result = await regenerateCampaignImage(campaign.id);

      if (!isMountedRef.current) return;

      if (!result.ok) {
        if (result.alreadyRunning) {
          setStatusLabel("Generation already in progress…");
          openEventStream("image");
          return;
        }

        setActiveMode(null);
        setStatusLabel(null);
        setCampaign((prev) => ({ ...prev, status: "READY" }));
        setWarningMessage(result.error);
        toast.warning(result.error);
        return;
      }

      setStatusLabel("Waiting in queue…");
      openEventStream("image");
    } catch (err) {
      if (!isMountedRef.current) return;
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to queue banner regeneration.";
      setActiveMode(null);
      setStatusLabel(null);
      setCampaign((prev) => ({ ...prev, status: "READY" }));
      setWarningMessage(msg);
      toast.warning(msg);
    } finally {
      inFlightActionRef.current = false;
    }
  }

  const st = statusConfig[campaign.status] || {
    badge: "bg-surface-subtle text-muted border border-border",
    dot: "bg-muted-light",
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/campaigns"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
        >
          <ArrowLeft size={14} />
          Back to campaigns
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {content && (
            <Link
              href="/dashboard/scheduler"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-coral"
            >
              <CalendarClock size={13} />
              Schedule Posts
            </Link>
          )}

          <Link
            href={`/dashboard/campaigns/${campaign.id}/edit`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
          >
            <Pencil size={13} />
            Edit details
          </Link>

          <DeleteCampaignButton campaignId={campaign.id} />
        </div>
      </div>

      {/* Hero Product Overview Bento Card */}
      <div className="bento-card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {campaign.imageUrl && (
            <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-subtle md:h-44 md:w-44">
              <Image
                src={campaign.imageUrl}
                alt={campaign.productName}
                fill
                sizes="(max-width: 768px) 100vw, 176px"
                className="object-cover"
              />
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <h1 className="break-words font-serif text-3xl font-bold tracking-tight text-navy">
                  {campaign.productName}
                </h1>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider ${st.badge}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${st.dot} ${
                      st.pulse ? "animate-pulse" : ""
                    }`}
                  />
                  {campaign.status}
                </span>
              </div>

              <p className="mb-5 break-words text-sm leading-relaxed text-muted">
                {campaign.description}
              </p>
            </div>

            {/* Metadata Pills */}
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
              {campaign.price != null && (
                <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                  <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                    <IndianRupee size={11} className="text-coral" />
                    Price
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-navy">
                    ₹{campaign.price}
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Users size={11} className="text-coral" />
                  Audience
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-navy">
                  {campaign.audience || "General audience"}
                </p>
              </div>

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Volume2 size={11} className="text-coral" />
                  Tone
                </p>
                <p className="mt-0.5 capitalize text-sm font-bold text-navy">
                  {campaign.tone.toLowerCase()}
                </p>
              </div>

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Calendar size={11} className="text-coral" />
                  Created
                </p>
                <p className="mt-0.5 text-sm font-bold text-navy">
                  {campaign.createdAtLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Content Studio Header */}
      <div className="bento-card space-y-3 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral-soft text-coral">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy">
                AI Content Studio
              </h2>
              <p className="text-xs text-muted">
                Generated banner, SEO blog article, and platform-ready social
                copy
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            {content && (
              <RegenerateImageButton
                isRunning={activeMode === "image"}
                disabled={isRunning}
                onClick={handleRegenerateImage}
              />
            )}
            <GenerateContentButton
              hasContent={!!content}
              isRunning={activeMode === "full"}
              disabled={isRunning}
              onClick={handleGenerateFull}
            />
          </div>
        </div>

        {/* Live Generation Progress Banner */}
        {isRunning && statusLabel && (
          <div className="flex items-center gap-2.5 rounded-xl border border-coral/20 bg-coral-soft/60 px-3.5 py-2.5 text-xs font-medium text-navy">
            <Loader2 size={14} className="shrink-0 animate-spin text-coral" />
            <span>{statusLabel}</span>
          </div>
        )}

        {/* Optional Banner Warning (Non-fatal — campaign copy succeeded) */}
        {warningMessage && !isRunning && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600" />
            <span>{warningMessage}</span>
          </div>
        )}

        {/* Total Generation Failure Alert */}
        {errorMessage && !isRunning && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Generated Content Area */}
      {!content ? (
        <div className="bento-card flex flex-col items-center justify-center border-dashed px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            {isRunning ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <Sparkles size={24} />
            )}
          </div>
          <p className="font-serif text-lg font-bold text-navy">
            {isRunning
              ? "Building your campaign assets…"
              : "No content generated yet"}
          </p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
            {isRunning
              ? statusLabel ||
                "MarketFlow AI is generating your SEO blog, social media copy, and marketing banner. This page will update automatically."
              : 'Click "Generate content" above to have MarketFlow AI build your SEO blog, social media posts, and marketing banner from these product details.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Row 1: Marketing Banner (Obsidian Showcase) + SEO Blog */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {content.generatedImageUrl && (
              <div className="flex flex-col justify-between rounded-[24px] bg-navy-dark p-5 text-white shadow-[0_12px_32px_rgba(14,15,18,0.16)] lg:col-span-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={15} className="text-coral" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                      Marketing Banner
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
                      1:1 Studio
                    </span>
                    <a
                      href={content.generatedImageUrl}
                      download={`${campaign.productName.toLowerCase().replace(/\s+/g, "-")}-banner.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-coral"
                    >
                      <Download size={11} />
                      Save
                    </a>
                  </div>
                </div>

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                  <Image
                    key={content.generatedImageUrl}
                    src={content.generatedImageUrl}
                    alt={`${campaign.productName} marketing banner`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                  {activeMode === "image" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 backdrop-blur-xs">
                      <Loader2 size={22} className="animate-spin text-coral" />
                      <span className="text-xs font-semibold text-white">
                        {statusLabel || "Updating banner…"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SEO Blog Card */}
            <div
              className={`bento-card flex flex-col p-6 ${
                content.generatedImageUrl ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-soft text-teal">
                    <FileText size={14} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal">
                    SEO Blog Article
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    Markdown
                  </span>
                  <CopyButton
                    text={`# ${content.seoTitle ?? ""}\n\n${content.blogMarkdown ?? ""}`}
                    label="Copy blog"
                  />
                </div>
              </div>

              <h3 className="break-words font-serif text-xl font-bold leading-snug text-navy">
                {content.seoTitle}
              </h3>

              {content.metaDescription && (
                <p className="mt-2 break-words border-l-2 border-coral/50 pl-3 text-xs italic leading-relaxed text-muted">
                  {content.metaDescription}
                </p>
              )}

              <div className="mt-4 max-h-80 flex-1 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-border bg-surface-subtle p-4 text-sm leading-relaxed text-foreground">
                {content.blogMarkdown}
              </div>
            </div>
          </div>

          {/* Row 2: Social Media Posts Bento Grid */}
          <div>
            <div className="mb-3 flex items-center gap-2 px-1">
              <Share2 size={15} className="text-coral" />
              <h3 className="text-sm font-bold text-navy">
                Platform-Ready Social Copy
              </h3>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-3">
              {/* X Post */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy-dark text-[11px] font-bold text-white">
                      𝕏
                    </span>
                    X (Twitter)
                  </span>
                  <CopyButton text={content.xPost ?? ""} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.xPost}
                </p>
              </div>

              {/* LinkedIn Post */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0A66C2] text-[11px] font-bold text-white">
                      in
                    </span>
                    LinkedIn
                  </span>
                  <CopyButton text={content.linkedinPost ?? ""} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.linkedinPost}
                </p>
              </div>

              {/* Instagram Caption */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-coral text-[11px] font-bold text-white">
                      IG
                    </span>
                    Instagram
                  </span>
                  <CopyButton text={content.instagramCaption ?? ""} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.instagramCaption}
                </p>
              </div>
            </div>
          </div>

          {/* Row 3: Hashtags Strip */}
          {content.hashtags.length > 0 && (
            <div className="bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-navy">
                  <Hash size={14} className="text-coral" />
                  Suggested Tags
                </span>
                {content.hashtags.map((tag: string) => (
                  <span
                    key={tag}
                    className="break-all rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-semibold text-navy transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <CopyButton
                text={content.hashtags.map((t: string) => `#${t}`).join(" ")}
                label="Copy all"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}