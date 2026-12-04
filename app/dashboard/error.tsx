"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  RotateCcw,
  LayoutDashboard,
  Megaphone,
  CalendarClock,
  ArrowUpRight,
} from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center py-8">
      <div className="w-full overflow-hidden rounded-[28px] border border-border bg-white p-3 shadow-[0_20px_60px_rgba(14,15,18,0.07)]">
        {/* Top Obsidian Error Banner */}
        <div className="relative overflow-hidden rounded-[22px] bg-navy-dark px-6 py-10 text-center text-white sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-coral/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-coral/15 blur-3xl" />

          <div className="relative mx-auto max-w-md">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/20 text-coral ring-1 ring-coral/30">
              <AlertTriangle size={22} />
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/75">
              Studio Recovery Mode
            </span>

            <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Something interrupted your workspace.
            </h1>

            <p className="mt-2.5 text-xs leading-relaxed text-white/65 sm:text-sm">
              A temporary error occurred while loading this view. Your saved
              campaigns and scheduled posts are completely safe.
            </p>

            {/* Optional Error Reference Box */}
            {(error.message || error.digest) && (
              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left">
                {error.message && (
                  <p className="line-clamp-2 break-words font-mono text-[11px] text-coral">
                    {error.message}
                  </p>
                )}
                {error.digest && (
                  <p className="mt-1 font-mono text-[10px] text-white/40">
                    Ref ID: {error.digest}
                  </p>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="bg-flame-mesh inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.35)] transition hover:opacity-95 active:scale-[0.99] sm:text-sm"
              >
                <RotateCcw size={15} />
                Try Again
              </button>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
              >
                <LayoutDashboard size={14} />
                Back to Overview
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Safe Routes */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            href="/dashboard/campaigns"
            className="group flex items-center justify-between rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 transition hover:border-navy/25 hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-navy shadow-2xs transition group-hover:bg-coral-soft group-hover:text-coral">
                <Megaphone size={15} />
              </div>
              <div>
                <p className="text-xs font-bold text-navy">Campaigns</p>
                <p className="text-[11px] text-muted">Open AI studio briefs</p>
              </div>
            </div>
            <ArrowUpRight
              size={14}
              className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
            />
          </Link>

          <Link
            href="/dashboard/scheduler"
            className="group flex items-center justify-between rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 transition hover:border-navy/25 hover:bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-navy shadow-2xs transition group-hover:bg-coral-soft group-hover:text-coral">
                <CalendarClock size={15} />
              </div>
              <div>
                <p className="text-xs font-bold text-navy">Publishing Queue</p>
                <p className="text-[11px] text-muted">Check scheduled posts</p>
              </div>
            </div>
            <ArrowUpRight
              size={14}
              className="text-muted-light transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}