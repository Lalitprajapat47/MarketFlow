"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

type BillingCycle = "monthly" | "yearly";

const PLANS = [
  {
    name: "Starter",
    monthlyPrice: "₹0",
    yearlyPrice: "₹0",
    periodLabel: "/ forever",
    description:
      "Ideal for testing product briefs and drafting multi-channel launch assets.",
    highlighted: false,
    ctaLabel: "Start Free",
    ctaHref: "/register",
    features: [
      "Up to 5 campaigns / month",
      "SEO blog + social copy drafts",
      "1:1 studio banner previews",
      "Manual publish export",
    ],
  },
  {
    name: "Pro Studio",
    monthlyPrice: "₹999",
    yearlyPrice: "₹799",
    periodLabel: "/ month",
    description:
      "Built for founders and solo builders shipping consistent launches every week.",
    highlighted: true,
    ctaLabel: "Launch Pro Studio",
    ctaHref: "/register",
    features: [
      "Unlimited product campaigns",
      "Background queue scheduler",
      "Direct OAuth for WordPress, LinkedIn, IG & X",
      "Priority multimodal generation",
      "1-click banner & copy regeneration",
    ],
  },
  {
    name: "Team",
    monthlyPrice: "₹2,499",
    yearlyPrice: "₹1,999",
    periodLabel: "/ month",
    description:
      "Shared workspace for lean marketing teams managing multiple product lines.",
    highlighted: false,
    ctaLabel: "Get Team Access",
    ctaHref: "/register",
    features: [
      "Multiple product workspaces",
      "Team campaign calendar & queues",
      "Custom brand tone presets",
      "Dedicated queue logs & retry status",
    ],
  },
];

export function LuxuryPricing({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <section id="pricing" className="mt-24">
      {/* Clean Editorial Header Directly on Off-White Canvas */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">
          Pricing
        </p>
        <h2
          className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-navy sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Plans built for{" "}
          <span
            className="font-normal italic tracking-[-0.01em] text-coral"
            style={{ fontFamily: "var(--font-editorial)" }}
          >
            serious launches.
          </span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-[15px]">
          Start free with core campaign generation, then upgrade when you
          automate scheduled multi-channel publishing.
        </p>

        {/* Crisp Light-Mode Billing Toggle */}
        <div className="mt-7 inline-flex items-center rounded-full border border-border bg-white p-1 shadow-[0_4px_16px_rgba(14,15,18,0.04)]">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
              billing === "monthly"
                ? "bg-navy-dark text-white shadow-xs"
                : "text-muted hover:text-navy"
            }`}
          >
            Monthly
          </button>

          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
              billing === "yearly"
                ? "bg-navy-dark text-white shadow-xs"
                : "text-muted hover:text-navy"
            }`}
          >
            <span>Yearly</span>
            <span className="rounded-full bg-coral px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              -20%
            </span>
          </button>
        </div>
      </div>

      {/* 3 Cards: 2 Airy White Cards Flanking 1 Obsidian-Flame Centerpiece Card */}
      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
        {PLANS.map((plan) => {
          const displayPrice =
            billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

          if (plan.highlighted) {
            return (
              <div
                key={plan.name}
                className="relative flex flex-col overflow-hidden rounded-[26px] border border-coral/35 bg-[#0A0B0F] p-6 text-white shadow-[0_28px_70px_rgba(14,15,18,0.22),0_0_40px_rgba(255,84,33,0.12)] transition-transform duration-300 lg:-translate-y-2 sm:p-7"
              >
                {/* Top Molten Flame Volumetric Spotlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-52"
                  style={{
                    background:
                      "radial-gradient(125% 90% at 50% -15%, rgba(255, 92, 40, 0.85) 0%, rgba(255, 84, 33, 0.24) 46%, transparent 78%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#ffc19e] to-transparent"
                />

                {/* Subtle Embossed MAi Watermark */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 124 100"
                  fill="none"
                  className="pointer-events-none absolute -right-5 -top-4 h-36 w-36 opacity-[0.06]"
                >
                  <path
                    d="M 8 14 Q 8 10 12 10 L 18 10 Q 22 10 24.5 13.5 L 53 53 Q 56 57 61 57 L 73 57 L 65 40 Q 63.5 36 66.5 33.5 Q 70.5 30.5 74 35 L 97.5 85.5 Q 99 90 94 90 L 86.5 90 Q 83 90 81.5 86.5 L 76 72 L 52.5 72 Q 46 72 42 66.5 L 21 37 L 21 86 Q 21 90 17 90 L 12 90 Q 8 90 8 86 Z"
                    fill="white"
                  />
                </svg>

                <div className="relative flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold tracking-tight text-white">
                    {plan.name}
                  </h3>
                  <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[10px] font-semibold tracking-wide text-white/95 backdrop-blur-md">
                    Most Popular
                  </span>
                </div>

                <p className="relative mt-2.5 min-h-[38px] text-xs leading-relaxed text-white/65">
                  {plan.description}
                </p>

                <div className="relative mt-6 flex items-baseline gap-1.5">
                  <span
                    className="text-4xl font-semibold tracking-[-0.03em] text-white sm:text-[42px]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {displayPrice}
                  </span>
                  <span className="text-xs text-white/50">
                    {plan.periodLabel}
                  </span>
                </div>

                <p className="relative mt-1 font-mono text-[10px] uppercase tracking-wider text-coral/90">
                  {billing === "yearly"
                    ? "Billed annually · Save 20%"
                    : "Cancel anytime"}
                </p>

                <Link
                  href={isLoggedIn ? "/dashboard" : plan.ctaHref}
                  className="relative mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff5421] via-[#ff6a33] to-[#ea4212] px-5 py-3 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_28px_rgba(255,84,33,0.38)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_16px_34px_rgba(255,84,33,0.5)]"
                >
                  <span>{isLoggedIn ? "Open in Studio" : plan.ctaLabel}</span>
                  <ArrowUpRight size={14} />
                </Link>

                <div className="relative my-6 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/40">
                    Included
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <ul className="relative space-y-3 text-xs">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-white/85"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-coral text-white shadow-[0_0_10px_rgba(255,84,33,0.45)]">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          }

          return (
            <div
              key={plan.name}
              className="flex flex-col rounded-[26px] border border-border bg-white p-6 text-navy shadow-[0_10px_34px_rgba(14,15,18,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-navy/20 hover:shadow-[0_18px_44px_rgba(14,15,18,0.07)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight text-navy">
                  {plan.name}
                </h3>
              </div>

              <p className="mt-2.5 min-h-[38px] text-xs leading-relaxed text-muted">
                {plan.description}
              </p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span
                  className="text-4xl font-semibold tracking-[-0.03em] text-navy sm:text-[42px]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {displayPrice}
                </span>
                <span className="text-xs text-muted">{plan.periodLabel}</span>
              </div>

              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-light">
                {plan.monthlyPrice === "₹0"
                  ? "No credit card needed"
                  : billing === "yearly"
                    ? "Billed annually · Save 20%"
                    : "Cancel anytime"}
              </p>

              <Link
                href={isLoggedIn ? "/dashboard" : plan.ctaHref}
                className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-subtle px-5 py-3 text-xs font-semibold text-navy transition-all duration-200 hover:border-navy-dark hover:bg-navy-dark hover:text-white"
              >
                <span>{isLoggedIn ? "Open in Studio" : plan.ctaLabel}</span>
                <ArrowUpRight size={14} />
              </Link>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted-light">
                  Included
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <ul className="space-y-3 text-xs">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-navy/85"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-coral">
                      <Check size={10} strokeWidth={2.75} />
                    </span>
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}