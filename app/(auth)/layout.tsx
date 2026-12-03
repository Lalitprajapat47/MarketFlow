"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  ArrowLeft,
  Check,
  FileText,
  ImageIcon,
  Share2,
  Clock3,
  Wand2,
  CheckCircle2,
  Package,
  Send,
} from "lucide-react";

type SlideItem = {
  id: number;
  badge: string;
  step: string;
  titlePrefix: string;
  titleAccent: string;
  description: string;
  /** Optional: Apne screenshots public/auth/ mein daal kar path uncomment kar dena */
  image?: string;
};

const SLIDES: SlideItem[] = [
  {
    id: 0,
    badge: "Step 01 · Product Input",
    step: "01 / 03",
    titlePrefix: "Drop your product.",
    titleAccent: "Skip the brief.",
    description:
      "Add a product name, price, photo, and target audience once — MarketFlow understands your brand voice instantly.",
    image: "/auth/slide-1.png",
  },
  {
    id: 1,
    badge: "Step 02 · Multimodal AI",
    step: "02 / 03",
    titlePrefix: "One click.",
    titleAccent: "Full campaign studio.",
    description:
      "AI simultaneously crafts an SEO blog article, studio-grade 1:1 marketing banner, and platform-tailored social copy.",
    image: "/auth/slide-2.png",
  },
  {
    id: 2,
    badge: "Step 03 · Auto-Publisher",
    step: "03 / 03",
    titlePrefix: "Schedule once.",
    titleAccent: "Publish everywhere.",
    description:
      "Queue posts across LinkedIn, X, Instagram, and WordPress — our background worker delivers them right on schedule.",
    image: "/auth/slide-3.png",
  },
];

function SlideVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#16181d]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral/20 text-coral">
              <Package size={16} />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                New Product Campaign
              </p>
              <p className="text-[11px] text-white/45">
                30-second campaign setup
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
            INPUT
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/40">
                Product Name
              </p>
              <p className="text-xs font-semibold text-white">
                Aura ANC Headphones
              </p>
            </div>
            <span className="rounded-lg bg-coral/15 px-2 py-1 text-[11px] font-bold text-coral">
              ₹4,999
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-white/40">
                Audience
              </p>
              <p className="mt-0.5 text-xs font-medium text-white/85">
                Creators &amp; Students
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-white/40">
                Brand Tone
              </p>
              <p className="mt-0.5 text-xs font-medium text-white/85">
                Energetic · Modern
              </p>
            </div>
          </div>
        </div>

        <div className="bg-flame-mesh mt-4 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(242,84,45,0.3)]">
          <Wand2 size={13} />
          Generate Complete Campaign
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#16181d]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-mesh text-xs font-bold text-white">
              AI
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                Aura ANC Headphones
              </p>
              <p className="text-[11px] text-white/45">
                4 marketing assets generated
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
            READY
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "SEO Blog", sub: "1,200 words", icon: FileText },
            { label: "1:1 Banner", sub: "Studio HD", icon: ImageIcon },
            { label: "Social Copy", sub: "3 platforms", icon: Share2 },
          ].map((asset) => (
            <div
              key={asset.label}
              className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5"
            >
              <div className="mb-2 flex items-center justify-between">
                <asset.icon size={13} className="text-coral" />
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-coral/20 text-coral">
                  <Check size={9} strokeWidth={3} />
                </span>
              </div>
              <p className="text-[11px] font-semibold text-white/90">
                {asset.label}
              </p>
              <p className="text-[10px] text-white/40">{asset.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-[11px]">
          <span className="flex items-center gap-1.5 text-white/75">
            <Sparkles size={12} className="text-coral" />
            Background removed &amp; banner composited
          </span>
          <span className="font-mono text-[10px] text-emerald-400">28s</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#16181d]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <Send size={15} />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">
              Publishing Queue
            </p>
            <p className="text-[11px] text-white/45">
              Background worker · Active
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          LIVE
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {[
          {
            short: "W",
            bg: "bg-[#21759B]",
            name: "WordPress SEO Blog",
            status: "Published",
            done: true,
          },
          {
            short: "in",
            bg: "bg-[#0A66C2]",
            name: "LinkedIn Launch Post",
            status: "Published",
            done: true,
          },
          {
            short: "IG",
            bg: "bg-coral",
            name: "Instagram 1:1 Banner",
            status: "Scheduled · 8:00 PM",
            done: false,
          },
        ].map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white ${row.bg}`}
              >
                {row.short}
              </span>
              <span className="text-xs font-medium text-white/90">
                {row.name}
              </span>
            </div>

            {row.done ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                <CheckCircle2 size={11} />
                {row.status}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-coral">
                <Clock3 size={11} />
                {row.status}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRegister = pathname === "/register";

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[activeSlide];

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8 sm:px-6"
      style={{
        backgroundImage:
          "radial-gradient(rgba(20, 21, 24, 0.08) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Top Floating Navigation Bar */}
      <div className="mb-5 flex w-full max-w-[1040px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral text-white shadow-[0_4px_12px_rgba(242,84,45,0.35)]">
            <Sparkles size={15} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-bold tracking-tight text-navy">
            MarketFlow <span className="text-coral">AI</span>
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-navy backdrop-blur-sm transition hover:border-navy/30 hover:bg-white"
        >
          <ArrowLeft size={13} />
          Home
        </Link>
      </div>

      {/* Single Unified Studio Window */}
      <div className="grid w-full max-w-[1040px] grid-cols-1 overflow-hidden rounded-[32px] border border-border bg-white p-2.5 shadow-[0_24px_70px_rgba(14,15,18,0.08)] lg:grid-cols-12">
        {/* Left Side: Clean Form Area */}
        <div className="flex flex-col justify-between px-5 py-7 sm:px-10 sm:py-10 lg:col-span-6">
          <div>
            {/* Segmented Mode Switcher */}
            <div className="mb-8 inline-grid grid-cols-2 rounded-full border border-border bg-surface-subtle p-1">
              <Link
                href="/login"
                className={`rounded-full px-5 py-2 text-center text-xs font-semibold transition ${
                  !isRegister
                    ? "bg-navy-dark text-white shadow-xs"
                    : "text-muted hover:text-navy"
                }`}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={`rounded-full px-5 py-2 text-center text-xs font-semibold transition ${
                  isRegister
                    ? "bg-navy-dark text-white shadow-xs"
                    : "text-muted hover:text-navy"
                }`}
              >
                Create account
              </Link>
            </div>

            {children}
          </div>

          <p className="mt-8 text-[11px] text-muted-light">
            Protected by encrypted HTTP-only sessions · MarketFlow Studio
          </p>
        </div>

        {/* Right Side: Auto-Rotating Product Showcase Panel */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative hidden flex-col justify-between overflow-hidden rounded-[24px] bg-[#0e0f12] p-8 text-white lg:col-span-6 lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {/* Subtle Top Accent Wash */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-coral/25 via-coral/5 to-transparent" />

          {/* Top Status Pill + Step Counter */}
          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/85">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              {current.badge}
            </span>
            <span className="font-mono text-[11px] text-white/40">
              {current.step}
            </span>
          </div>

          {/* Center Auto-Changing Visual Stage */}
          <div className="relative my-auto py-7">
            <div className="relative min-h-[255px]">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`transition-all duration-500 ease-out ${
                      isActive
                        ? "relative translate-y-0 opacity-100"
                        : "pointer-events-none absolute inset-0 translate-y-3 opacity-0"
                    }`}
                  >
                    {slide.image ? (
                      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#16181d] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                        <Image
                          src={slide.image}
                          alt={slide.badge}
                          fill
                          sizes="460px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <SlideVisual index={idx} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Editorial Caption + Interactive Slide Switcher */}
          <div className="relative border-t border-white/10 pt-5">
            <div className="min-h-[82px]">
              <h2 className="font-serif text-2xl font-bold leading-snug tracking-tight text-white">
                {current.titlePrefix}{" "}
                <span className="text-coral">{current.titleAccent}</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/60">
                {current.description}
              </p>
            </div>

            {/* Clickable Pill Indicators */}
            <div className="mt-5 flex items-center gap-2">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Show ${slide.badge}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-10 bg-coral"
                        : "w-3 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                );
              })}
              <span className="ml-auto text-[10px] text-white/35">
                {paused ? "Paused" : "Auto-playing"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}