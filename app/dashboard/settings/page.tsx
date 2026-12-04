import Link from "next/link";
import { redirect } from "next/navigation";
import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  Settings2,
  Fingerprint,
  Sparkles,
  Plug,
  Megaphone,
  Send,
  ArrowUpRight,
  Lock,
  CalendarClock,
  BarChart3,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { CopyButton } from "@/components/dashboard/CopyButton";

export default async function SettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const [user, campaignCount, connectedCount, publishedCount] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: session.sub },
      }),
      prisma.campaign.count({
        where: { userId: session.sub },
      }),
      prisma.socialAccount.count({
        where: { userId: session.sub },
      }),
      prisma.scheduledPost.count({
        where: {
          campaign: { userId: session.sub },
          status: "PUBLISHED",
        },
      }),
    ]);

  if (!user) {
    redirect("/login");
  }

  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";
  const joinedDate = user.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Settings
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
              <Settings2 size={12} className="text-coral" />
              Account &amp; Workspace
            </span>
          </div>
          <p className="text-sm text-muted">
            View your MarketFlow AI profile, workspace activity, and session
            security details.
          </p>
        </div>

        <Link
          href="/dashboard/integrations"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral sm:w-auto"
        >
          <Plug size={15} />
          Manage Integrations
        </Link>
      </div>

      {/* Top Row: Obsidian Identity Banner + Flame Workspace Snapshot */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Obsidian Profile Identity Card */}
        <div className="relative overflow-hidden rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)] sm:p-7 lg:col-span-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-coral/25 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="bg-flame-mesh flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-serif text-2xl font-bold text-white shadow-[0_8px_24px_rgba(242,84,45,0.35)] sm:h-20 sm:w-20 sm:text-3xl">
                {initial}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Account Active
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
                    Studio v2.0
                  </span>
                </div>

                <h2 className="mt-2 truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                  {user.name}
                </h2>
                <p className="mt-0.5 truncate text-xs text-white/60 sm:text-sm">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-start rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 sm:items-end">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Member Since
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {joinedDate}
              </p>
            </div>
          </div>

          {/* Live Workspace Counters Strip */}
          <div className="relative mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <Megaphone size={12} className="text-coral" />
                Campaigns
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {campaignCount}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <Plug size={12} className="text-coral" />
                Channels
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {connectedCount}
                <span className="text-xs font-normal text-white/40"> / 4</span>
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <Send size={12} className="text-coral" />
                Published
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-white">
                {publishedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Flame Accent Workspace Status Card */}
        <div className="bg-flame-mesh flex flex-col justify-between rounded-[24px] p-6 text-white shadow-[0_10px_28px_rgba(242,84,45,0.2)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              Workspace Plan
            </span>
            <Sparkles size={18} className="text-white/90" />
          </div>

          <div className="mt-6">
            <h3 className="font-serif text-2xl font-bold leading-snug">
              MarketFlow Studio
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/85">
              Full access to multimodal campaign generation, studio banners, and
              automated channel publishing queues.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/dashboard/campaigns/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/40"
            >
              New Campaign
              <ArrowUpRight size={13} />
            </Link>
            <Link
              href="/dashboard/analytics"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              Analytics
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Account Details + Security & Quick Navigation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Detailed Account Information */}
        <div className="bento-card p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <UserRound size={17} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy">
                  Profile Information
                </h2>
                <p className="text-xs text-muted">
                  Identity details linked to your MarketFlow AI account
                </p>
              </div>
            </div>

            <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-muted">
              Read-only
            </span>
          </div>

          <div className="space-y-3">
            {/* Full Name */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-navy">
                  <UserRound size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">Full Name</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">
                    {user.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Email Address */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-navy">
                  <Mail size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Email Address
                  </p>
                  <p className="mt-0.5 break-all text-sm font-bold text-navy">
                    {user.email}
                  </p>
                </div>
              </div>
              <CopyButton text={user.email} label="Copy" />
            </div>

            {/* Workspace / User ID */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-navy">
                  <Fingerprint size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Workspace ID
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold text-navy">
                    {user.id}
                  </p>
                </div>
              </div>
              <CopyButton text={user.id} label="Copy ID" />
            </div>

            {/* Member Since */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-navy">
                  <CalendarDays size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted">
                    Member Since
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-navy">
                    {joinedDate}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Security + Workspace Shortcuts */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Session & Security Card */}
          <div className="bento-card p-6">
            <div className="mb-4 flex items-center gap-2.5 border-b border-border pb-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-soft text-teal">
                <ShieldCheck size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy">
                  Session &amp; Security
                </h2>
                <p className="text-[11px] text-muted">
                  Protected workspace authentication
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/60 p-3.5">
                <Lock size={15} className="mt-0.5 shrink-0 text-teal" />
                <div>
                  <p className="text-xs font-bold text-navy">
                    Encrypted HTTP-only session
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Your workspace is signed in securely. Connected OAuth tokens
                    are scoped strictly for publishing.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-border bg-white p-3.5">
                <p className="text-xs font-semibold text-navy">
                  Profile editing note
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Account identity fields are currently synced directly from
                  your MarketFlow AI registration record.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Workspace Links */}
          <div className="bento-card p-6">
            <h2 className="mb-4 text-sm font-bold text-navy">
              Workspace Shortcuts
            </h2>

            <div className="space-y-2">
              {[
                {
                  href: "/dashboard/integrations",
                  label: "Connected Channels",
                  sub: `${connectedCount} of 4 linked`,
                  icon: Plug,
                },
                {
                  href: "/dashboard/scheduler",
                  label: "Publishing Queue",
                  sub: "Manage scheduled & live posts",
                  icon: CalendarClock,
                },
                {
                  href: "/dashboard/analytics",
                  label: "Performance Analytics",
                  sub: "Delivery rate & 7-day trends",
                  icon: BarChart3,
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between rounded-xl border border-border bg-surface-subtle/50 px-3.5 py-3 transition hover:border-navy/25 hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-navy shadow-2xs transition group-hover:bg-coral-soft group-hover:text-coral">
                      <item.icon size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-navy group-hover:text-coral">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-muted">{item.sub}</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}