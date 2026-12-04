import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Send,
  ArrowUpRight,
  Plus,
  Activity,
  RefreshCw,
  Layers,
  Sparkles,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const platforms = [
  {
    key: "INSTAGRAM",
    label: "Instagram",
    short: "IG",
    badgeStyle: "bg-coral text-white",
  },
  {
    key: "LINKEDIN",
    label: "LinkedIn",
    short: "in",
    badgeStyle: "bg-[#0A66C2] text-white",
  },
  {
    key: "X",
    label: "X (Twitter)",
    short: "𝕏",
    badgeStyle: "bg-navy-dark text-white",
  },
  {
    key: "WORDPRESS",
    label: "WordPress",
    short: "W",
    badgeStyle: "bg-[#21759B] text-white",
  },
];

export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session) return null;

  const posts = await prisma.scheduledPost.findMany({
    where: {
      campaign: { userId: session.sub },
    },
    select: {
      platform: true,
      status: true,
      scheduledAt: true,
      attempts: true,
    },
    orderBy: { scheduledAt: "asc" },
  });

  const total = posts.length;
  const published = posts.filter((p) => p.status === "PUBLISHED").length;
  const failed = posts.filter((p) => p.status === "FAILED").length;
  const pending = posts.filter((p) => p.status === "PENDING").length;
  const processing = posts.filter((p) => p.status === "PROCESSING").length;

  const completed = published + failed;
  const successRate =
    completed > 0 ? Math.round((published / completed) * 100) : 0;

  const totalAttempts = posts.reduce((sum, post) => sum + post.attempts, 0);
  const avgAttempts =
    total > 0 ? (totalAttempts / total).toFixed(1) : "0.0";

  const platformStats = platforms.map((platform) => {
    const platformPosts = posts.filter(
      (post) => post.platform === platform.key
    );
    const platPublished = platformPosts.filter(
      (p) => p.status === "PUBLISHED"
    ).length;
    const platFailed = platformPosts.filter(
      (p) => p.status === "FAILED"
    ).length;
    const platPending = platformPosts.filter(
      (p) => p.status === "PENDING" || p.status === "PROCESSING"
    ).length;
    const platCompleted = platPublished + platFailed;
    const platRate =
      platCompleted > 0 ? Math.round((platPublished / platCompleted) * 100) : null;

    return {
      ...platform,
      total: platformPosts.length,
      published: platPublished,
      failed: platFailed,
      pending: platPending,
      rate: platRate,
    };
  });

  const topPlatform = [...platformStats].sort((a, b) => b.total - a.total)[0];

  const today = new Date();
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });

  const dailyStats = lastSevenDays.map((date, idx) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const dayPosts = posts.filter(
      (post) => post.scheduledAt >= date && post.scheduledAt < nextDate
    );

    return {
      key: date.toISOString(),
      weekday: date.toLocaleDateString("en-IN", { weekday: "short" }),
      dayNum: date.toLocaleDateString("en-IN", { day: "numeric" }),
      count: dayPosts.length,
      publishedCount: dayPosts.filter((p) => p.status === "PUBLISHED").length,
      isToday: idx === 6,
    };
  });

  const last7Total = dailyStats.reduce((sum, d) => sum + d.count, 0);
  const maxDailyCount = Math.max(...dailyStats.map((d) => d.count), 1);

  return (
    <div className="w-full min-w-0 space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Analytics
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
              <Activity size={12} className="text-coral" />
              Last 7 days
            </span>
            {completed > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                {successRate}% delivery rate
              </span>
            )}
          </div>
          <p className="text-sm text-muted">
            Track publishing velocity, delivery health, and channel breakdown
            across your connected accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/scheduler"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2.5 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
          >
            View Queue
            <ArrowUpRight size={14} />
          </Link>
          <Link
            href="/dashboard/scheduler/new"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-coral"
          >
            <Plus size={15} />
            Schedule Post
          </Link>
        </div>
      </div>

      {/* Clickable Bento KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {/* Hero Flame Card */}
        <Link
          href="/dashboard/scheduler"
          className="bg-flame-mesh group relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_10px_28px_rgba(242,84,45,0.22)] transition duration-200 hover:-translate-y-0.5"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 backdrop-blur-sm">
              <Send size={16} className="text-white" />
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
              All Channels
            </span>
          </div>
          <p className="text-xs font-medium text-white/80">Total Posts</p>
          <div className="mt-1 flex items-end justify-between">
            <p className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              {total}
            </p>
            <ArrowUpRight
              size={16}
              className="text-white/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
        </Link>

        {/* Published */}
        <Link
          href="/dashboard/scheduler?status=PUBLISHED"
          className="bento-card group flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-soft text-teal">
              <CheckCircle2 size={17} />
            </div>
            <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[10px] font-semibold text-teal">
              Delivered
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Published</p>
            <p className="mt-1 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {published}
            </p>
          </div>
        </Link>

        {/* Pending + Processing */}
        <Link
          href="/dashboard/scheduler?status=PENDING"
          className="bento-card group flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={17} />
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
              Queued
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Pending / Active</p>
            <p className="mt-1 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {pending + processing}
            </p>
          </div>
        </Link>

        {/* Failed */}
        <Link
          href="/dashboard/scheduler?status=FAILED"
          className="bento-card group flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25"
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
              {failed}
            </p>
          </div>
        </Link>
      </div>

      {/* Middle 12-Col Bento: 7-Day Activity Chart + Obsidian Delivery Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7-Day Scheduled Activity */}
        <div className="bento-card flex flex-col justify-between p-6 lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <BarChart3 size={17} />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy">
                  7-Day Publishing Velocity
                </h2>
                <p className="text-xs text-muted">
                  Posts scheduled per day over the past week
                </p>
              </div>
            </div>
            <span className="rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-semibold text-navy">
              {last7Total} posts this week
            </span>
          </div>

          <div className="relative flex h-56 items-end justify-between gap-2 rounded-2xl border border-border bg-surface-subtle/60 px-3 pb-4 pt-8 sm:gap-4 sm:px-5">
            {/* Subtle horizontal reference lines */}
            <div className="pointer-events-none absolute inset-x-4 top-10 border-t border-dashed border-border/80" />
            <div className="pointer-events-none absolute inset-x-4 top-1/2 border-t border-dashed border-border/80" />

            {dailyStats.map((day) => {
              const barHeight =
                day.count > 0
                  ? Math.max(Math.round((day.count / maxDailyCount) * 100), 12)
                  : 4;

              return (
                <div
                  key={day.key}
                  className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      day.count > 0
                        ? day.isToday
                          ? "bg-coral-soft text-coral"
                          : "bg-white text-navy shadow-2xs"
                        : "text-muted-light"
                    }`}
                  >
                    {day.count}
                  </span>

                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      title={`${day.weekday} ${day.dayNum}: ${day.count} posts (${day.publishedCount} published)`}
                      className={`w-full max-w-11 rounded-t-xl transition-all duration-300 ${
                        day.count === 0
                          ? "bg-border/70"
                          : day.isToday
                          ? "bg-flame-mesh shadow-[0_6px_16px_rgba(242,84,45,0.3)]"
                          : "bg-navy-dark hover:bg-coral"
                      }`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>

                  <div className="text-center leading-tight">
                    <p
                      className={`text-xs font-semibold ${
                        day.isToday ? "text-coral" : "text-navy"
                      }`}
                    >
                      {day.weekday}
                    </p>
                    <p className="text-[10px] text-muted-light">{day.dayNum}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dark Obsidian Delivery Health Card */}
        <div className="flex flex-col justify-between rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-coral">
                Delivery Health
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80">
                <Sparkles size={11} className="text-coral" />
                {completed} completed
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <p className="font-serif text-5xl font-bold tracking-tight text-white">
                {successRate}%
              </p>
              <span className="text-xs text-white/60">
                Success rate
              </span>
            </div>

            {/* Segmented Dark Progress Bar */}
            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/10">
              {completed > 0 && (
                <>
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${(published / completed) * 100}%` }}
                  />
                  <div
                    className="h-full bg-coral transition-all"
                    style={{ width: `${(failed / completed) * 100}%` }}
                  />
                </>
              )}
            </div>

            <div className="mt-2.5 flex justify-between text-[11px] text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {published} published
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                {failed} failed
              </span>
            </div>
          </div>

          {/* Execution Metrics Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <RefreshCw size={11} className="text-coral" />
                Total Attempts
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {totalAttempts}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <Layers size={11} className="text-coral" />
                Avg / Post
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {avgAttempts}
              </p>
            </div>
          </div>

          {/* Bottom Highlight Strip */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-xs">
            <span className="text-white/65">
              {processing > 0 ? "Active worker jobs" : "Top active channel"}
            </span>
            {processing > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {processing} publishing now
              </span>
            ) : (
              <span className="font-semibold text-white">
                {topPlatform && topPlatform.total > 0
                  ? `${topPlatform.label} (${topPlatform.total})`
                  : "No posts yet"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Platform Performance Breakdown */}
      <div className="bento-card p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-navy">
              Channel Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Click any platform to inspect its publishing history in the queue
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-teal" />
              Published
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-coral" />
              Failed
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {platformStats.map((platform) => (
            <Link
              key={platform.key}
              href={`/dashboard/scheduler?platform=${platform.key}`}
              className="group rounded-2xl border border-border bg-surface-subtle/50 p-4 transition duration-200 hover:border-navy/25 hover:bg-white hover:shadow-[0_8px_24px_rgba(14,15,18,0.05)]"
            >
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-2xs ${platform.badgeStyle}`}
                  >
                    {platform.short}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-navy transition group-hover:text-coral">
                      {platform.label}
                    </p>
                    <p className="text-[11px] text-muted">
                      {platform.total} scheduled post
                      {platform.total === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {platform.rate !== null && (
                    <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-teal">
                      {platform.rate}%
                    </span>
                  )}
                  <ArrowUpRight
                    size={15}
                    className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
                  />
                </div>
              </div>

              {/* Stacked Channel Bar */}
              <div className="mb-3.5 flex h-2 overflow-hidden rounded-full bg-border/70">
                {platform.total > 0 && (
                  <>
                    <div
                      className="bg-teal"
                      style={{
                        width: `${(platform.published / platform.total) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-amber-500"
                      style={{
                        width: `${(platform.pending / platform.total) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-coral"
                      style={{
                        width: `${(platform.failed / platform.total) * 100}%`,
                      }}
                    />
                  </>
                )}
              </div>

              {/* Mini Stats Row */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-border/80 bg-white px-2 py-2">
                  <p className="text-sm font-bold text-teal">
                    {platform.published}
                  </p>
                  <p className="text-[10px] font-medium text-muted">
                    Published
                  </p>
                </div>
                <div className="rounded-xl border border-border/80 bg-white px-2 py-2">
                  <p className="text-sm font-bold text-amber-600">
                    {platform.pending}
                  </p>
                  <p className="text-[10px] font-medium text-muted">Pending</p>
                </div>
                <div className="rounded-xl border border-border/80 bg-white px-2 py-2">
                  <p className="text-sm font-bold text-coral">
                    {platform.failed}
                  </p>
                  <p className="text-[10px] font-medium text-muted">Failed</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}