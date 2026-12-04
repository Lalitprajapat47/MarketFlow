import Link from "next/link";
import {
  Briefcase,
  Globe2,
  Camera,
  CheckCircle2,
  AlertCircle,
  Plug,
  ArrowUpRight,
  Unplug,
  ShieldCheck,
  CalendarClock,
  X as CloseIcon,
} from "lucide-react";

import type { SocialAccount } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

import { connectInstagram, disconnectAccount } from "./actions";

import { ConnectWordPressForm } from "@/components/dashboard/ConnectWordPressForm";

const ERROR_MESSAGES: Record<string, string> = {
  linkedin_not_configured:
    "LinkedIn isn't configured. Check LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in your environment.",
  linkedin_state: "LinkedIn sign-in didn't complete. Please try again.",
  linkedin_token: "LinkedIn rejected the sign-in. Please try again.",

  x_not_configured:
    "X isn't configured. Check X_CLIENT_ID and X_CLIENT_SECRET in your environment.",
  x_state: "X sign-in didn't complete. Please try again.",
  x_token: "X rejected the sign-in. Please try again.",

  instagram_not_configured:
    "Instagram isn't configured. Check your Instagram credentials.",
  instagram_callback: "Instagram connection failed. Check the server logs.",
  instagram_state: "Instagram sign-in didn't complete. Please try again.",
};

const connectedPlatformNames: Record<string, string> = {
  linkedin: "LinkedIn",
  x: "X",
  wordpress: "WordPress",
  instagram: "Instagram",
};

const cardClass =
  "bento-card group flex min-w-0 flex-col justify-between p-6 transition duration-200 hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-[0_12px_30px_rgba(14,15,18,0.06)]";

const connectButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-coral";

const disconnectButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm font-semibold text-muted transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral";

function ConnectionStatus({ connected }: { connected: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${
        connected
          ? "bg-teal-soft text-teal"
          : "border border-border bg-surface-subtle text-muted"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          connected ? "bg-teal" : "bg-muted-light"
        }`}
      />
      {connected ? "Connected" : "Not connected"}
    </span>
  );
}

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    connected?: string;
  }>;
}) {
  const { error, connected } = await searchParams;

  const session = await getSession();

  if (!session) {
    return null;
  }

  const accounts = await prisma.socialAccount.findMany({
    where: {
      userId: session.sub,
    },
  });

  const linkedin = accounts.find(
    (account: SocialAccount) => account.platform === "LINKEDIN"
  );

  const x = accounts.find((account: SocialAccount) => account.platform === "X");

  const wordpress = accounts.find(
    (account: SocialAccount) => account.platform === "WORDPRESS"
  );

  const instagram = accounts.find(
    (account: SocialAccount) => account.platform === "INSTAGRAM"
  );

  const connectedCount = accounts.length;

  const channelSummary = [
    { name: "LinkedIn", active: !!linkedin },
    { name: "X", active: !!x },
    { name: "WordPress", active: !!wordpress },
    { name: "Instagram", active: !!instagram },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Integrations
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
              <Plug size={12} className="text-coral" />
              {connectedCount} of 4 active
            </span>
          </div>
          <p className="max-w-2xl text-sm text-muted">
            Connect the publishing channels MarketFlow AI will post to
            automatically on your behalf.
          </p>
        </div>

        <Link
          href="/dashboard/scheduler/new"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral sm:w-auto"
        >
          <CalendarClock size={15} />
          Schedule Post
        </Link>
      </div>

      {/* Obsidian Connection Hub Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)] lg:col-span-8">
          <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-coral/25 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                <ShieldCheck size={12} className="text-coral" />
                OAuth 2.0 Publishing Hub
              </div>
              <h2 className="font-serif text-2xl font-bold">
                Publishing Channels
              </h2>
              <p className="mt-1 text-xs text-white/60">
                Tokens are securely encrypted and used strictly for scheduled
                campaign publishing.
              </p>
            </div>

            <div className="flex items-baseline gap-1.5 sm:text-right">
              <span className="font-serif text-4xl font-bold tabular-nums text-white">
                {connectedCount}
              </span>
              <span className="text-sm font-medium text-white/50">
                / 4 connected
              </span>
            </div>
          </div>

          {/* 4-Channel Segmented Progress Bar */}
          <div className="relative mt-6 grid grid-cols-4 gap-2">
            {channelSummary.map((ch) => (
              <div key={ch.name} className="space-y-1.5">
                <div
                  className={`h-2 w-full rounded-full transition-all ${
                    ch.active ? "bg-coral" : "bg-white/12"
                  }`}
                />
                <p
                  className={`text-[11px] font-medium ${
                    ch.active ? "text-white" : "text-white/40"
                  }`}
                >
                  {ch.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Flame Accent Quick Info Card */}
        <div className="bg-flame-mesh flex flex-col justify-between rounded-[24px] p-6 text-white shadow-[0_10px_28px_rgba(242,84,45,0.2)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              Auto-Sync
            </span>
            <Globe2 size={18} className="text-white/90" />
          </div>
          <div className="mt-5">
            <p className="font-serif text-xl font-bold leading-snug">
              One campaign, four platforms
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              Once linked, select any connected channel inside Scheduler to
              queue hands-free publishing.
            </p>
            <Link
              href="/dashboard/scheduler"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/35"
            >
              Open Queue
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-coral/25 bg-coral-soft p-4"
        >
          <div className="flex min-w-0 items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-coral" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-coral">Connection failed</p>
              <p className="mt-0.5 break-words text-xs leading-relaxed text-navy/80">
                {ERROR_MESSAGES[error] ||
                  "Something went wrong. Please try again."}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/integrations"
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-coral/70 transition hover:bg-coral/10 hover:text-coral"
          >
            <CloseIcon size={15} />
          </Link>
        </div>
      )}

      {/* Success Message */}
      {connected && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-teal/25 bg-teal-soft p-4"
        >
          <div className="flex min-w-0 items-start gap-3">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-teal">
                Connection successful
              </p>
              <p className="mt-0.5 break-words text-xs text-navy/80">
                {connectedPlatformNames[connected] || connected} is now linked
                and ready for auto-publishing.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/integrations"
            aria-label="Dismiss notice"
            className="rounded-lg p-1 text-teal/70 transition hover:bg-teal/10 hover:text-teal"
          >
            <CloseIcon size={15} />
          </Link>
        </div>
      )}

      {/* Platform Bento Grid */}
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
        {/* LinkedIn */}
        <div className={cardClass}>
          <div>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0A66C2] text-white shadow-xs">
                  <Briefcase size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy">LinkedIn</h3>
                  <p className="text-xs text-muted">Professional network</p>
                </div>
              </div>

              <ConnectionStatus connected={!!linkedin} />
            </div>

            {linkedin ? (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Connected account
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">
                    {linkedin.accountLabel}
                  </p>
                </div>
                <Link
                  href="/dashboard/scheduler?platform=LINKEDIN"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-coral transition hover:underline"
                >
                  Queue
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            ) : (
              <p className="mb-6 text-sm leading-relaxed text-muted">
                Connect your LinkedIn profile to auto-publish long-form launch
                updates and professional thought-leadership posts.
              </p>
            )}
          </div>

          <div className="mt-auto">
            {linkedin ? (
              <form action={disconnectAccount.bind(null, "LINKEDIN")}>
                <button type="submit" className={disconnectButtonClass}>
                  <Unplug size={15} />
                  Disconnect LinkedIn
                </button>
              </form>
            ) : (
              <a
                href="/api/integrations/linkedin/connect"
                className={connectButtonClass}
              >
                Connect LinkedIn
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>

        {/* X (Twitter) */}
        <div className={cardClass}>
          <div>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-dark text-lg font-bold text-white shadow-xs">
                  𝕏
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy">X (Twitter)</h3>
                  <p className="text-xs text-muted">Real-time short updates</p>
                </div>
              </div>

              <ConnectionStatus connected={!!x} />
            </div>

            {x ? (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Connected account
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">
                    {x.accountLabel}
                  </p>
                </div>
                <Link
                  href="/dashboard/scheduler?platform=X"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-coral transition hover:underline"
                >
                  Queue
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            ) : (
              <p className="mb-6 text-sm leading-relaxed text-muted">
                Connect your X account to schedule crisp product announcements,
                launch hooks, and campaign threads.
              </p>
            )}
          </div>

          <div className="mt-auto">
            {x ? (
              <form action={disconnectAccount.bind(null, "X")}>
                <button type="submit" className={disconnectButtonClass}>
                  <Unplug size={15} />
                  Disconnect X
                </button>
              </form>
            ) : (
              <a
                href="/api/integrations/x/connect"
                className={connectButtonClass}
              >
                Connect X
                <ArrowUpRight size={15} />
              </a>
            )}
            <p className="mt-3 text-center text-[11px] text-muted-light">
              X requires a paid API plan for direct publishing.
            </p>
          </div>
        </div>

        {/* Instagram */}
        <div className={cardClass}>
          <div>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white shadow-xs">
                  <Camera size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy">Instagram</h3>
                  <p className="text-xs text-muted">Visual banners &amp; reels</p>
                </div>
              </div>

              <ConnectionStatus connected={!!instagram} />
            </div>

            {instagram ? (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Connected account
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">
                    {instagram.accountLabel}
                  </p>
                </div>
                <Link
                  href="/dashboard/scheduler?platform=INSTAGRAM"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-coral transition hover:underline"
                >
                  Queue
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            ) : (
              <p className="mb-6 text-sm leading-relaxed text-muted">
                Connect your Instagram Professional account to publish
                AI-generated studio banners and tailored captions.
              </p>
            )}
          </div>

          <div className="mt-auto">
            {instagram ? (
              <form action={disconnectAccount.bind(null, "INSTAGRAM")}>
                <button type="submit" className={disconnectButtonClass}>
                  <Unplug size={15} />
                  Disconnect Instagram
                </button>
              </form>
            ) : (
              <form action={connectInstagram}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
                >
                  Connect Instagram
                  <ArrowUpRight size={15} />
                </button>
              </form>
            )}
            <p className="mt-3 text-center text-[11px] text-muted-light">
              Professional Creator or Business account required.
            </p>
          </div>
        </div>

        {/* WordPress */}
        <div className={cardClass}>
          <div>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#21759B] text-white shadow-xs">
                  <Globe2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy">WordPress</h3>
                  <p className="text-xs text-muted">SEO blog publishing</p>
                </div>
              </div>

              <ConnectionStatus connected={!!wordpress} />
            </div>

            {wordpress ? (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Connected site
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">
                    {wordpress.accountLabel}
                  </p>
                </div>
                <Link
                  href="/dashboard/scheduler?platform=WORDPRESS"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-coral transition hover:underline"
                >
                  Queue
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            ) : (
              <p className="mb-5 text-sm leading-relaxed text-muted">
                Link your WordPress website via Application Password to push
                AI-generated SEO blog articles directly.
              </p>
            )}
          </div>

          <div className="mt-auto">
            {wordpress ? (
              <form action={disconnectAccount.bind(null, "WORDPRESS")}>
                <button type="submit" className={disconnectButtonClass}>
                  <Unplug size={15} />
                  Disconnect WordPress
                </button>
              </form>
            ) : (
              <ConnectWordPressForm />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}