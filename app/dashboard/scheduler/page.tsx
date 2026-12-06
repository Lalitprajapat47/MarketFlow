import Link from "next/link";
import {
  CalendarClock,
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RefreshCw,
  FileText,
  Plus,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";
import type { ScheduledPost, Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { RetryScheduledPostButton } from "@/components/dashboard/RetryScheduledPostButton";
import { CancelScheduledPostButton } from "@/components/dashboard/CancelScheduledPostButton";
import { CopyButton } from "@/components/dashboard/CopyButton";

const statusConfig: Record<
  string,
  { badge: string; dot: string; pulse?: boolean }
> = {
  PENDING: {
    badge: "bg-amber-50 text-amber-700 border border-amber-200/70",
    dot: "bg-amber-500",
    pulse: true,
  },
  PROCESSING: {
    badge: "bg-blue-50 text-blue-700 border border-blue-200/70",
    dot: "bg-blue-500",
    pulse: true,
  },
  PUBLISHED: {
    badge: "bg-teal-soft text-teal",
    dot: "bg-teal",
  },
  FAILED: {
    badge: "bg-coral-soft text-coral",
    dot: "bg-coral",
  },
};

const platformMeta: Record<
  string,
  { label: string; short: string; style: string }
> = {
  LINKEDIN: {
    label: "LinkedIn",
    short: "in",
    style: "bg-[#0A66C2] text-white",
  },
  X: {
    label: "X (Twitter)",
    short: "𝕏",
    style: "bg-navy-dark text-white",
  },
  WORDPRESS: {
    label: "WordPress",
    short: "W",
    style: "bg-[#21759B] text-white",
  },
  INSTAGRAM: {
    label: "Instagram",
    short: "IG",
    style: "bg-coral text-white",
  },
};

const filters = [
  { label: "All Posts", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Failed", value: "FAILED" },
] as const;

const platformFilters = [
  { label: "All Channels", value: "ALL" },
  { label: "LinkedIn", value: "LINKEDIN" },
  { label: "X", value: "X" },
  { label: "WordPress", value: "WORDPRESS" },
  { label: "Instagram", value: "INSTAGRAM" },
] as const;

type StatusFilter = (typeof filters)[number]["value"];
type PlatformFilter = (typeof platformFilters)[number]["value"];

type PostWithCampaign = ScheduledPost & {
  campaign: Pick<Campaign, "id" | "productName">;
};

function buildSchedulerHref(status: StatusFilter, platform: PlatformFilter) {
  const query = new URLSearchParams();
  if (status !== "ALL") query.set("status", status);
  if (platform !== "ALL") query.set("platform", platform);
  const qs = query.toString();
  return qs ? `/dashboard/scheduler?${qs}` : "/dashboard/scheduler";
}

export default async function SchedulerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; platform?: string }>;
}) {
  const session = await getSession();

  if (!session) return null;

  const params = await searchParams;

  const selectedStatus: StatusFilter = filters.some(
    (filter) => filter.value === params.status
  )
    ? (params.status as StatusFilter)
    : "ALL";

  const selectedPlatform: PlatformFilter = platformFilters.some(
    (pf) => pf.value === params.platform
  )
    ? (params.platform as PlatformFilter)
    : "ALL";

  const baseWhere = {
    campaign: {
      userId: session.sub,
    },
  };

  const where = {
    ...baseWhere,
    ...(selectedStatus !== "ALL" ? { status: selectedStatus } : {}),
    ...(selectedPlatform !== "ALL"
      ? { platform: selectedPlatform as ScheduledPost["platform"] }
      : {}),
  };

  // Fetch the post list and all status totals in two database queries.
  // The previous version ran five separate count queries on every page load.
  const [posts, statusGroups] = await Promise.all([
    prisma.scheduledPost.findMany({
      where,
      include: {
        campaign: {
          select: {
            id: true,
            productName: true,
          },
        },
      },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.scheduledPost.groupBy({
      by: ["status"],
      where: baseWhere,
      _count: {
        _all: true,
      },
    }),
  ]);

  const countFor = (status: ScheduledPost["status"]) =>
    statusGroups.find((item) => item.status === status)?._count._all ?? 0;

  const totalCount = statusGroups.reduce(
    (total, item) => total + item._count._all,
    0
  );
  const pendingCount = countFor("PENDING");
  const processingCount = countFor("PROCESSING");
  const publishedCount = countFor("PUBLISHED");
  const failedCount = countFor("FAILED");

  const counts: Record<string, number> = {
    ALL: totalCount,
    PENDING: pendingCount,
    PROCESSING: processingCount,
    PUBLISHED: publishedCount,
    FAILED: failedCount,
  };

  const completedTotal = publishedCount + failedCount;
  const successRate =
    completedTotal > 0 ? Math.round((publishedCount / completedTotal) * 100) : null;
  const isFiltered = selectedStatus !== "ALL" || selectedPlatform !== "ALL";

  return (
    <div className="w-full min-w-0 space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Publishing Queue
            </h1>
            <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
              {totalCount} total
            </span>
            {successRate !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                {successRate}% delivery rate
              </span>
            )}
          </div>
          <p className="max-w-2xl text-sm text-muted">
            Monitor scheduled posts, retry failures, and track live publishing
            across your connected channels.
          </p>
        </div>

        <Link
          href="/dashboard/scheduler/new"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral sm:w-auto"
        >
          <Plus size={16} />
          Schedule a post
        </Link>
      </div>

      {/* Clickable Bento Summary KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {/* Hero Flame Card */}
        <Link
          href={buildSchedulerHref("ALL", "ALL")}
          className={`bg-flame-mesh group relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_10px_28px_rgba(242,84,45,0.22)] transition duration-200 hover:-translate-y-0.5 ${
            selectedStatus === "ALL" && selectedPlatform === "ALL"
              ? "ring-2 ring-navy-dark/30 ring-offset-2"
              : ""
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 backdrop-blur-sm">
              <FileText size={17} className="text-white" />
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
              All Channels
            </span>
          </div>
          <p className="text-xs font-medium text-white/80">Total Posts</p>
          <p className="mt-1 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            {totalCount}
          </p>
        </Link>

        {/* Pending */}
        <Link
          href={buildSchedulerHref("PENDING", selectedPlatform)}
          className={`bento-card flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25 ${
            selectedStatus === "PENDING"
              ? "border-amber-400 ring-2 ring-amber-400/20"
              : ""
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={17} />
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
              Upcoming
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Pending</p>
            <p className="mt-1 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {pendingCount}
            </p>
          </div>
        </Link>

        {/* Published */}
        <Link
          href={buildSchedulerHref("PUBLISHED", selectedPlatform)}
          className={`bento-card flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25 ${
            selectedStatus === "PUBLISHED"
              ? "border-teal ring-2 ring-teal/20"
              : ""
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-soft text-teal">
              <CheckCircle2 size={17} />
            </div>
            <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[10px] font-semibold text-teal">
              Live
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Published</p>
            <p className="mt-1 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {publishedCount}
            </p>
          </div>
        </Link>

        {/* Failed */}
        <Link
          href={buildSchedulerHref("FAILED", selectedPlatform)}
          className={`bento-card flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25 ${
            selectedStatus === "FAILED"
              ? "border-coral ring-2 ring-coral/20"
              : ""
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-soft text-coral">
              <AlertCircle size={17} />
            </div>
            <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[10px] font-semibold text-coral">
              Attention
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Failed</p>
            <p className="mt-1 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {failedCount}
            </p>
          </div>
        </Link>
      </div>

      {/* Live Worker Processing Indicator */}
      {processingCount > 0 && (
        <div className="flex items-center justify-between gap-3.5 rounded-2xl bg-navy-dark px-5 py-4 text-white shadow-md">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral/20 text-coral">
              <LoaderCircle size={18} className="animate-spin" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {processingCount} post{processingCount > 1 ? "s" : ""} currently
                publishing
              </p>
              <p className="text-xs text-white/60">
                Your background worker is actively delivering to connected
                channels.
              </p>
            </div>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Worker Live
          </span>
        </div>
      )}

      {/* Dual Filter Bar: Status Pills + Channel Pills */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        {/* Status Segmented Bar */}
        <div className="-mx-1 overflow-x-auto px-1 pb-1 lg:pb-0">
          <div className="inline-flex items-center gap-1 rounded-full border border-border bg-white p-1.5">
            {filters.map((filter) => {
              const active = selectedStatus === filter.value;

              return (
                <Link
                  key={filter.value}
                  href={buildSchedulerHref(filter.value, selectedPlatform)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-navy-dark text-white shadow-xs"
                      : "text-muted hover:bg-surface-subtle hover:text-navy"
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-surface-subtle text-muted"
                    }`}
                  >
                    {counts[filter.value]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Channel Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {platformFilters.map((pf) => {
            const active = selectedPlatform === pf.value;
            return (
              <Link
                key={pf.value}
                href={buildSchedulerHref(selectedStatus, pf.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-coral bg-coral-soft text-coral"
                    : "border-border bg-white text-muted hover:border-navy/25 hover:text-navy"
                }`}
              >
                {pf.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Post Feed */}
      {posts.length === 0 ? (
        <div className="bento-card flex flex-col items-center justify-center border-dashed px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <CalendarClock size={24} />
          </div>

          <p className="font-serif text-lg font-bold text-navy">
            {isFiltered ? "No posts match these filters" : "No scheduled posts yet"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            {isFiltered
              ? "Try clearing your active status or channel filter to view the full publishing queue."
              : "Schedule a generated campaign post to automate publishing across your connected social platforms."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {isFiltered && (
              <Link
                href="/dashboard/scheduler"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-surface-subtle"
              >
                <RotateCcw size={14} />
                Reset filters
              </Link>
            )}
            <Link
              href="/dashboard/scheduler/new"
              className="inline-flex items-center gap-2 rounded-full bg-navy-dark px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-coral"
            >
              <Plus size={16} />
              Schedule a post
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post: PostWithCampaign) => {
            const st = statusConfig[post.status] || {
              badge: "bg-surface-subtle text-muted border border-border",
              dot: "bg-muted-light",
            };
            const platform = platformMeta[post.platform] || {
              label: post.platform,
              short: post.platform.slice(0, 2),
              style: "bg-navy text-white",
            };

            return (
              <div
                key={post.id}
                className="bento-card min-w-0 p-5 transition duration-200 hover:border-navy/25 hover:shadow-[0_10px_28px_rgba(14,15,18,0.05)] sm:p-6"
              >
                {/* Top Bar: Platform Badge + Campaign Name + Status */}
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-xs ${platform.style}`}
                    >
                      {platform.short}
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/campaigns/${post.campaign.id}`}
                        className="group inline-flex max-w-full items-center gap-1 text-base font-bold text-navy transition hover:text-coral"
                      >
                        <span className="truncate">
                          {post.campaign.productName}
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-muted-light transition group-hover:text-coral"
                        />
                      </Link>

                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                        <span className="font-semibold text-navy/80">
                          {platform.label}
                        </span>
                        <span className="text-border">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 size={12} className="text-muted-light" />
                          {post.scheduledAt.toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <CopyButton text={post.content} label="Copy text" />
                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider ${st.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${st.dot} ${
                          st.pulse ? "animate-pulse" : ""
                        }`}
                      />
                      {post.status}
                    </span>
                  </div>
                </div>

                {/* Post Content Preview */}
                <div className="min-w-0 rounded-2xl border border-border bg-surface-subtle p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                    {post.content.length > 320
                      ? `${post.content.slice(0, 320)}...`
                      : post.content}
                  </p>
                </div>

                {/* Live Status Callouts */}
                {post.status === "PUBLISHED" && (
                  <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
                    <CheckCircle2 size={13} />
                    Delivered to {platform.label}
                  </p>
                )}

                {post.status === "PROCESSING" && (
                  <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <LoaderCircle size={13} className="animate-spin" />
                    Publishing in progress...
                  </p>
                )}

                {post.status === "FAILED" && (
                  <div className="mt-4 rounded-2xl border border-coral/20 bg-coral-soft p-4">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-coral">
                      <AlertCircle size={14} />
                      Publishing failed
                    </p>
                    <p className="break-words text-xs leading-relaxed text-navy/80">
                      {post.lastError || "No error details available."}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-coral">
                      Maximum retry attempts reached or publishing stopped.
                    </p>
                  </div>
                )}

                {/* Footer & Action Buttons */}
                <div className="mt-4 flex flex-col gap-3 border-t border-border pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <RefreshCw size={12} className="text-muted-light" />
                      Attempts: {post.attempts}
                    </span>
                    <span>
                      Created: {post.createdAt.toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {post.status === "PENDING" && (
                      <CancelScheduledPostButton postId={post.id} />
                    )}

                    {post.status === "FAILED" && (
                      <RetryScheduledPostButton postId={post.id} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}