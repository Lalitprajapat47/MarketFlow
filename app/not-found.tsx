import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  LayoutDashboard,
  Megaphone,
  CalendarClock,
} from "lucide-react";
import MarketFlowLogo from "@/components/MarketFlowLogo";

export default function NotFound() {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground sm:px-6"
      style={{
        backgroundImage:
          "radial-gradient(rgba(20, 21, 24, 0.08) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Top Brand Bar */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center">
          <MarketFlowLogo size={38} showWordmark darkText />
        </Link>
      </div>

      {/* Main Bento 404 Window */}
      <div className="w-full max-w-2xl overflow-hidden rounded-[32px] border border-border bg-white p-3 shadow-[0_24px_70px_rgba(14,15,18,0.08)]">
        {/* Top Obsidian Visual Banner */}
        <div className="relative overflow-hidden rounded-[24px] bg-navy-dark px-6 py-12 text-center text-white sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coral/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-coral/15 blur-3xl" />

          <div className="relative mx-auto max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/80">
              <Compass size={13} className="text-coral" />
              Error 404 · Route Not Found
            </span>

            <p className="mt-5 font-serif text-6xl font-bold tracking-tight text-white sm:text-7xl">
              4<span className="text-coral">0</span>4
            </p>

            <h1 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
              This page drifted out of flow.
            </h1>

            <p className="mt-2.5 text-xs leading-relaxed text-white/65 sm:text-sm">
              The campaign, post, or route you&apos;re looking for doesn&apos;t
              exist or may have been removed.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="bg-flame-mesh inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.35)] transition hover:opacity-95 sm:text-sm"
              >
                <LayoutDashboard size={15} />
                Open Dashboard
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
              >
                <ArrowLeft size={14} />
                Back to Home
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Quick Recovery Links */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            href="/dashboard/campaigns"
            className="group flex items-center justify-between rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3.5 transition hover:border-navy/25 hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-navy shadow-2xs transition group-hover:bg-coral-soft group-hover:text-coral">
                <Megaphone size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-navy">Campaigns</p>
                <p className="text-[11px] text-muted">Browse all AI briefs</p>
              </div>
            </div>
            <ArrowUpRight
              size={15}
              className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
            />
          </Link>

          <Link
            href="/dashboard/scheduler"
            className="group flex items-center justify-between rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3.5 transition hover:border-navy/25 hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-navy shadow-2xs transition group-hover:bg-coral-soft group-hover:text-coral">
                <CalendarClock size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-navy">Publishing Queue</p>
                <p className="text-[11px] text-muted">Check scheduled posts</p>
              </div>
            </div>
            <ArrowUpRight
              size={15}
              className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}