"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const CHANNELS = ["WordPress", "LinkedIn", "X (Twitter)", "Instagram"];

export function LuxuryCtaBanner({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="mt-20">
      <div className="relative overflow-hidden rounded-[28px] border border-black/10 bg-[#0A0B0F] px-6 py-10 text-white shadow-[0_24px_64px_rgba(14,15,18,0.18)] sm:px-11 sm:py-12">
        {/* Clean Bottom-Right Molten Flame Horizon Glow (Compact & Sculptural) */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 62% 85% at 86% 115%, #ff8a4c 0%, #ff5421 30%, rgba(180, 44, 10, 0.4) 58%, transparent 82%)",
          }}
          className="pointer-events-none absolute inset-0 blur-[24px]"
        />

        {/* Subtle Top Glass Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {/* Sleek Horizontal Split Layout (No Towering Empty Black Space) */}
        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-coral">
              Autonomous Launch Pipeline
            </p>
            <h2
              className="mt-2.5 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ready to automate your{" "}
              <span
                className="font-normal italic tracking-[-0.01em] text-white/85"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                next launch?
              </span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/65">
              Enter one product brief and generate your SEO blog, social copy,
              and 1:1 studio banner in under a minute.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:shrink-0">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A0B0F] shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95"
              >
                <span>Open Dashboard</span>
                <ArrowUpRight
                  size={15}
                  className="text-coral transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A0B0F] shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95"
                >
                  <span>Get started free</span>
                  <ArrowUpRight
                    size={15}
                    className="text-coral transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.1]"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Minimal Footer Strip Inside CTA */}
        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px]">
          <span className="text-white/50">
            Direct OAuth publishing supported for
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/85">
            {CHANNELS.map((ch) => (
              <span key={ch}>{ch}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}