import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  Sparkles,
  Plug,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { SocialAccount } from "@prisma/client";
import { ScheduleForm } from "@/components/dashboard/ScheduleForm";

const allChannels = [
  { key: "LINKEDIN", label: "LinkedIn", short: "in", style: "bg-[#0A66C2] text-white" },
  { key: "X", label: "X (Twitter)", short: "𝕏", style: "bg-navy-dark text-white" },
  { key: "WORDPRESS", label: "WordPress", short: "W", style: "bg-[#21759B] text-white" },
  { key: "INSTAGRAM", label: "Instagram", short: "IG", style: "bg-coral text-white" },
];

export default async function NewScheduledPostPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const [campaigns, accounts] = await Promise.all([
    prisma.campaign.findMany({
      where: { userId: session.sub, content: { isNot: null } },
      include: {
        content: {
          select: {
            blogMarkdown: true,
            xPost: true,
            linkedinPost: true,
            instagramCaption: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.socialAccount.findMany({
      where: { userId: session.sub },
    }),
  ]);

  const connectedPlatforms = accounts.map(
    (account: SocialAccount) => account.platform
  );
  const connectedSet = new Set<string>(connectedPlatforms);

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Top Back Pill */}
      <div>
        <Link
          href="/dashboard/scheduler"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
        >
          <ArrowLeft size={14} />
          Back to publishing queue
        </Link>
      </div>

      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Schedule a Post
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-semibold text-coral">
              <CalendarClock size={13} />
              Auto-Publisher
            </span>
          </div>
          <p className="text-sm text-muted">
            Pick a ready campaign, choose a connected platform, and queue your
            publish time.
          </p>
        </div>
      </div>

      {/* 2-Column Bento Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Main Scheduling Form */}
        <div className="bento-card min-w-0 p-6 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <Sparkles size={17} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy">
                  Post Scheduling Details
                </h2>
                <p className="text-xs text-muted">
                  Auto-fills copy from your selected AI campaign
                </p>
              </div>
            </div>
            <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-muted">
              {campaigns.length} ready
            </span>
          </div>

          {campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-subtle/60 px-6 py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                <Sparkles size={20} />
              </div>
              <p className="font-serif text-lg font-bold text-navy">
                No AI-ready campaigns yet
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                Generate content inside a campaign first so MarketFlow can
                pre-fill your social post and blog copy here.
              </p>
              <Link
                href="/dashboard/campaigns/new"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-coral"
              >
                <Plus size={14} />
                Create Campaign
              </Link>
            </div>
          ) : (
            <ScheduleForm
              campaigns={campaigns}
              connectedPlatforms={connectedPlatforms}
            />
          )}
        </div>

        {/* Right Column: Connected Channels + Obsidian Worker Card */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Connected Channels Overview */}
          <div className="bento-card p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-soft text-teal">
                  <Plug size={15} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy">
                    Channel Status
                  </h2>
                  <p className="text-[11px] text-muted">
                    {connectedPlatforms.length} of {allChannels.length} connected
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/integrations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-coral transition hover:underline"
              >
                Manage
                <ArrowUpRight size={13} />
              </Link>
            </div>

            <div className="space-y-2.5">
              {allChannels.map((ch) => {
                const isConnected = connectedSet.has(ch.key);
                return (
                  <div
                    key={ch.key}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${ch.style}`}
                      >
                        {ch.short}
                      </span>
                      <span className="text-xs font-semibold text-navy">
                        {ch.label}
                      </span>
                    </div>

                    {isConnected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-0.5 text-[10px] font-bold text-teal">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                        Connected
                      </span>
                    ) : (
                      <Link
                        href="/dashboard/integrations"
                        className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[10px] font-semibold text-muted transition hover:border-coral/40 hover:text-coral"
                      >
                        Connect
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dark Obsidian Worker Info Card */}
          <div className="rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-coral">
                Background Worker
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Active
              </span>
            </div>

            <h3 className="mt-2 font-serif text-xl font-bold">
              Automated Delivery
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/65">
              Once scheduled, your post enters the publishing queue and goes
              live automatically at the exact time you select.
            </p>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-white/75">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0 text-coral" />
                <span>Automatic retries on temporary API hiccups</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock3 size={14} className="shrink-0 text-coral" />
                <span>Cancel or edit queue items anytime before launch</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}