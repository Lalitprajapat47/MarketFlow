import Link from "next/link";
import {
  Megaphone,
  FileText,
  CalendarClock,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  Sparkles,
  Check,
  Layers,
} from "lucide-react";
import type { Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

function getStatusStyle(status: string) {
  const s = status.toUpperCase();
  if (s === "COMPLETED" || s === "PUBLISHED" || s === "ACTIVE") {
    return "bg-teal-soft text-teal";
  }
  if (s === "GENERATING" || s === "PROCESSING" || s === "SCHEDULED") {
    return "bg-coral-soft text-coral";
  }
  if (s === "FAILED") {
    return "bg-red-50 text-red-600";
  }
  return "bg-surface-subtle text-muted border border-border";
}

export default async function DashboardPage() {
  const session = await getSession();
  const userId = session!.sub;

  const [campaignCount, generatedCount, scheduledCount, publishedCount] =
    await Promise.all([
      prisma.campaign.count({ where: { userId } }),
      prisma.campaignContent.count({ where: { campaign: { userId } } }),
      prisma.scheduledPost.count({
        where: { campaign: { userId }, status: "PENDING" },
      }),
      prisma.scheduledPost.count({
        where: { campaign: { userId }, status: "PUBLISHED" },
      }),
    ]);

  const recentCampaigns = await prisma.campaign.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  // Pipeline ratios for segmented progress bar
  const totalActivity = generatedCount + scheduledCount + publishedCount;
  const genPct =
    totalActivity > 0 ? Math.round((generatedCount / totalActivity) * 100) : 45;
  const schedPct =
    totalActivity > 0 ? Math.round((scheduledCount / totalActivity) * 100) : 35;
  const pubPct =
    totalActivity > 0 ? Math.max(0, 100 - genPct - schedPct) : 20;

  const workflowSteps = [
    {
      title: "Create first campaign",
      subtitle: "Add product details & audience",
      done: campaignCount > 0,
      href: "/dashboard/campaigns/new",
    },
    {
      title: "Generate AI assets",
      subtitle: "SEO blog, social posts & banner",
      done: generatedCount > 0,
      href: "/dashboard/campaigns",
    },
    {
      title: "Schedule auto-publish",
      subtitle: "Queue posts across platforms",
      done: scheduledCount > 0 || publishedCount > 0,
      href: "/dashboard/scheduler",
    },
    {
      title: "Publish live content",
      subtitle: "Track delivered campaign posts",
      done: publishedCount > 0,
      href: "/dashboard/integrations",
    },
  ];

  const completedSteps = workflowSteps.filter((s) => s.done).length;

  return (
    <div className="space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Overview
            </h1>
            <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-muted">
              {todayLabel}
            </span>
          </div>
          <p className="text-sm text-muted">
            Your AI campaigns, generated assets, and publishing pipeline — all
            in one place.
          </p>
        </div>

        <Link
          href="/dashboard/campaigns/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral"
        >
          <Plus size={16} />
          New Campaign
        </Link>
      </div>

      {/* Row 1: Bento KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Hero Flame Card */}
        <div className="bg-flame-mesh relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_10px_28px_rgba(242,84,45,0.22)]">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/25 backdrop-blur-sm">
              <Megaphone size={18} className="text-white" />
            </div>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
              Live Studio
            </span>
          </div>
          <p className="text-xs font-medium text-white/80">Total Campaigns</p>
          <div className="mt-1 flex items-baseline justify-between">
            <p className="font-serif text-4xl font-bold tracking-tight">
              {campaignCount}
            </p>
            <span className="h-1.5 w-6 rounded-full bg-white/70" />
          </div>
        </div>

        {/* Stat 2: Generated Content */}
        <div className="bento-card flex flex-col justify-between p-5 transition hover:border-navy/20">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
              <FileText size={18} />
            </div>
            <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-muted">
              AI Assets
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Generated Content</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-serif text-4xl font-bold tracking-tight text-navy">
                {generatedCount}
              </p>
              <div className="flex gap-1">
                <span className="h-1.5 w-4 rounded-full bg-coral" />
                <span className="h-1.5 w-2 rounded-full bg-border" />
              </div>
            </div>
          </div>
        </div>

        {/* Stat 3: Scheduled */}
        <div className="bento-card flex flex-col justify-between p-5 transition hover:border-navy/20">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral-soft text-coral">
              <CalendarClock size={18} />
            </div>
            <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral">
              Queued
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Scheduled Posts</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-serif text-4xl font-bold tracking-tight text-navy">
                {scheduledCount}
              </p>
              <div className="flex gap-1">
                <span className="h-1.5 w-3 rounded-full bg-navy" />
                <span className="h-1.5 w-3 rounded-full bg-coral" />
              </div>
            </div>
          </div>
        </div>

        {/* Stat 4: Published */}
        <div className="bento-card flex flex-col justify-between p-5 transition hover:border-navy/20">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-soft text-teal">
              <CheckCircle2 size={18} />
            </div>
            <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-semibold text-teal">
              Delivered
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-muted">Published Posts</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-serif text-4xl font-bold tracking-tight text-navy">
                {publishedCount}
              </p>
              <div className="flex gap-1">
                <span className="h-1.5 w-5 rounded-full bg-teal" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Main Bento Split (Left: Recent Campaigns | Right: Pipeline + Obsidian Checklist) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Recent Campaigns */}
        <div className="bento-card flex flex-col p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-navy">
                <Layers size={16} />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy">
                  Recent Campaigns
                </h2>
                <p className="text-xs text-muted">
                  Latest product campaigns in your workspace
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/campaigns"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-coral/40 hover:text-coral"
            >
              View all
              <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentCampaigns.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-subtle/60 px-6 py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                <Sparkles size={22} />
              </div>
              <p className="text-sm font-semibold text-navy">
                No campaigns yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted">
                Enter your first product to auto-generate an SEO blog, social
                posts, and a custom marketing banner.
              </p>
              <Link
                href="/dashboard/campaigns/new"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-coral"
              >
                <Plus size={14} />
                Create First Campaign
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentCampaigns.map((c: Campaign) => (
                <Link
                  key={c.id}
                  href={`/dashboard/campaigns/${c.id}`}
                  className="group flex items-center justify-between gap-4 py-3.5 transition hover:px-1"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-surface-subtle font-serif text-sm font-bold text-navy transition group-hover:bg-coral-soft group-hover:text-coral">
                      {c.productName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy group-hover:text-coral">
                        {c.productName}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {c.audience || "General audience"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${getStatusStyle(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Segmented Pipeline + Obsidian Workflow Card */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* Segmented Pipeline Card */}
          <div className="bento-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy">Content Pipeline</h2>
              <span className="font-serif text-lg font-bold text-navy">
                {totalActivity}
              </span>
            </div>

            <div className="mb-2 flex justify-between text-[11px] font-semibold text-muted">
              <span>{genPct}% Generated</span>
              <span>{schedPct}% Queued</span>
              <span>{pubPct}% Live</span>
            </div>

            <div className="flex h-9 w-full gap-1.5 overflow-hidden">
              <div
                style={{ width: `${Math.max(genPct, 12)}%` }}
                className="rounded-xl bg-coral transition-all"
              />
              <div
                style={{ width: `${Math.max(schedPct, 12)}%` }}
                className="rounded-xl bg-coral/40 transition-all"
              />
              <div
                style={{ width: `${Math.max(pubPct, 12)}%` }}
                className="rounded-xl bg-coral-soft transition-all"
              />
            </div>
          </div>

          {/* Dark Obsidian Workflow Checklist Card */}
          <div className="flex-1 rounded-[24px] bg-navy-dark p-5 text-white shadow-[0_12px_32px_rgba(14,15,18,0.16)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Studio Workflow
              </h2>
              <span className="rounded-full bg-coral/20 px-2.5 py-0.5 text-[11px] font-semibold text-coral">
                {completedSteps}/{workflowSteps.length}
              </span>
            </div>

            <div className="space-y-3">
              {workflowSteps.map((step) => (
                <Link
                  key={step.title}
                  href={step.href}
                  className="group flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5 transition hover:bg-white/[0.08]"
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-semibold ${
                        step.done ? "text-white/95" : "text-white/75"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="truncate text-[11px] text-white/40">
                      {step.subtitle}
                    </p>
                  </div>
                  <div
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${
                      step.done
                        ? "bg-coral text-white"
                        : "border border-white/20 text-transparent group-hover:border-white/40"
                    }`}
                  >
                    <Check size={12} strokeWidth={3} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}