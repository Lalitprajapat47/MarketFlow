
import Link from "next/link";
import {
  CalendarClock,
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RefreshCw,
  FileText,
} from "lucide-react";
import type { ScheduledPost, Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { RetryScheduledPostButton } from "@/components/dashboard/RetryScheduledPostButton";
import { CancelScheduledPostButton } from "@/components/dashboard/CancelScheduledPostButton";

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  PUBLISHED: "bg-teal-soft text-teal",
  FAILED: "bg-coral-soft text-coral",
};

const platformLabels: Record<string, string> = {
  LINKEDIN: "LinkedIn",
  X: "X",
  WORDPRESS: "WordPress",
  INSTAGRAM: "Instagram",
};

const filters = [
  { label: "All Posts", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Failed", value: "FAILED" },
] as const;

type StatusFilter = (typeof filters)[number]["value"];

type PostWithCampaign = ScheduledPost & {
  campaign: Campaign;
};

export default async function SchedulerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getSession();

  if (!session) return null;

  const params = await searchParams;

  const selectedStatus: StatusFilter = filters.some(
    (filter) => filter.value === params.status
  )
    ? (params.status as StatusFilter)
    : "ALL";

  const baseWhere = {
    campaign: {
      userId: session.sub,
    },
  };

  const where = {
    ...baseWhere,
    ...(selectedStatus !== "ALL" ? { status: selectedStatus } : {}),
  };

  const [
    posts,
    totalCount,
    pendingCount,
    processingCount,
    publishedCount,
    failedCount,
  ] = await Promise.all([
    prisma.scheduledPost.findMany({
      where,
      include: { campaign: true },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.scheduledPost.count({ where: baseWhere }),
    prisma.scheduledPost.count({
      where: { ...baseWhere, status: "PENDING" },
    }),
    prisma.scheduledPost.count({
      where: { ...baseWhere, status: "PROCESSING" },
    }),
    prisma.scheduledPost.count({
      where: { ...baseWhere, status: "PUBLISHED" },
    }),
    prisma.scheduledPost.count({
      where: { ...baseWhere, status: "FAILED" },
    }),
  ]);

  const counts: Record<string, number> = {
    ALL: totalCount,
    PENDING: pendingCount,
    PROCESSING: processingCount,
    PUBLISHED: publishedCount,
    FAILED: failedCount,
  };

  const summaryCards = [
    {
      label: "Total Posts",
      count: totalCount,
      color: "text-navy",
      icon: FileText,
    },
    {
      label: "Pending",
      count: pendingCount,
      color: "text-amber-600",
      icon: Clock3,
    },
    {
      label: "Published",
      count: publishedCount,
      color: "text-teal",
      icon: CheckCircle2,
    },
    {
      label: "Failed",
      count: failedCount,
      color: "text-coral",
      icon: AlertCircle,
    },
  ];

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
            Publishing History
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Monitor scheduled posts and publishing activity across all your
            connected platforms.
          </p>
        </div>

        <Link
          href="/dashboard/scheduler/new"
          className="inline-flex w-full shrink-0 items-center justify-center rounded-xl bg-coral px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
        >
          + Schedule a post
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-white p-3.5 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted sm:text-sm">
                  {card.label}
                </p>
                <Icon size={18} className={`${card.color} shrink-0`} />
              </div>

              <p className={`mt-2 text-2xl font-bold sm:text-3xl ${card.color}`}>
                {card.count}
              </p>
            </div>
          );
        })}
      </div>

      {/* Processing Indicator */}
      {processingCount > 0 && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <LoaderCircle
            size={20}
            className="mt-0.5 shrink-0 animate-spin text-blue-600"
          />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-blue-800">
              {processingCount} post(s) currently publishing
            </p>
            <p className="mt-1 text-xs leading-relaxed text-blue-700">
              Your publishing worker is processing these posts.
            </p>
          </div>
        </div>
      )}

      {/* Status Filters */}
      <div className="mb-5 -mx-1 overflow-x-auto px-1 pb-2">
        <div className="flex w-max gap-2">
          {filters.map((filter) => {
            const active = selectedStatus === filter.value;

            return (
              <Link
                key={filter.value}
                href={
                  filter.value === "ALL"
                    ? "/dashboard/scheduler"
                    : `/dashboard/scheduler?status=${filter.value}`
                }
                className={`whitespace-nowrap rounded-lg px-3.5 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                  active
                    ? "bg-navy text-white"
                    : "border border-border bg-white text-muted hover:border-navy hover:text-navy"
                }`}
              >
                {filter.label} ({counts[filter.value]})
              </Link>
            );
          })}
        </div>
      </div>

      {/* Post History */}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-5 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-soft text-teal">
            <CalendarClock size={24} />
          </div>

          <p className="mb-1 font-semibold text-navy">No posts found</p>

          <p className="mb-5 max-w-sm text-sm leading-relaxed text-muted">
            There are no posts in this category yet. Schedule a post to get
            started.
          </p>

          <Link
            href="/dashboard/scheduler/new"
            className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark"
          >
            + Schedule a post
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post: PostWithCampaign) => (
            <div
              key={post.id}
              className="min-w-0 rounded-2xl border border-border bg-white p-4 transition hover:border-navy/20 sm:p-5"
            >
              {/* Campaign and Status */}
              <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2">
                <h3 className="min-w-0 break-words font-semibold text-navy">
                  {post.campaign.productName}
                </h3>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide sm:text-xs ${
                    statusStyles[post.status] || "bg-gray-100 text-gray-600"
                  }`}
                >
                  {post.status}
                </span>
              </div>

              {/* Platform and Date */}
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock size={14} />
                  {platformLabels[post.platform] || post.platform}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {post.scheduledAt.toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Post Content */}
              <div className="min-w-0 rounded-xl bg-background p-3 sm:p-4">
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
                  {post.content.length > 300
                    ? `${post.content.slice(0, 300)}...`
                    : post.content}
                </p>
              </div>

              {/* Status Messages */}
              {post.status === "PUBLISHED" && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal">
                  <CheckCircle2 size={14} />
                  Successfully published
                </p>
              )}

              {post.status === "PROCESSING" && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                  <LoaderCircle size={14} className="animate-spin" />
                  Publishing in progress
                </p>
              )}

              {/* Failed Details */}
              {post.status === "FAILED" && (
                <div className="mt-4 rounded-xl bg-coral-soft p-3 sm:p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-coral">
                    <AlertCircle size={14} />
                    Publishing failed
                  </p>

                  <p className="break-words text-xs leading-relaxed text-coral">
                    {post.lastError || "No error details available."}
                  </p>

                  <p className="mt-2 text-xs text-coral">
                    Maximum retry attempts reached or publishing stopped.
                  </p>
                </div>
              )}

              {/* Footer and Actions */}
              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-light">
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw size={12} />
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
          ))}
        </div>
      )}
    </div>
  );
}
