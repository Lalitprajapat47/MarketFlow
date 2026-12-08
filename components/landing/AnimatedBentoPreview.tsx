"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Layers,
  Globe,
  CheckCircle2,
  LoaderCircle,
  Clock,
} from "lucide-react";

const CHANNELS = ["Instagram", "LinkedIn", "X (Twitter)", "WordPress"];

const PIPELINE_ITEMS = [
  {
    id: "blog",
    step: "01",
    label: "SEO Blog → WordPress",
    title: "SEO Blog",
    detail: "Long-form article, H2 structure & meta tags ready.",
  },
  {
    id: "social",
    step: "02",
    label: "Launch Post → LinkedIn",
    title: "Social Copy",
    detail: "LinkedIn narrative, X launch hooks & hashtags synced.",
  },
  {
    id: "banner",
    step: "03",
    label: "Banner Story → Instagram",
    title: "1:1 Studio Banner",
    detail: "Background-removed composite & IG caption rendered.",
  },
];

export function AnimatedBentoPreview() {
  const uid = useId().replace(/:/g, "");
  const deckRef = useRef<HTMLElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);

  const [revealed, setRevealed] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [pointer, setPointer] = useState({ x: 70, y: 30, inside: false });

  useEffect(() => {
    const node = deckRef.current;
    if (!node) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    const timer = setTimeout(() => setRevealed(true), 280);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_ITEMS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  function handleCardMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = heroCardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPointer({ x, y, inside: true });
  }

  const fogShiftX = pointer.inside ? ((pointer.x - 50) / 50) * 16 : 0;
  const fogShiftY = pointer.inside ? ((pointer.y - 50) / 50) * 12 : 0;

  return (
    <section
      id="preview"
      ref={deckRef}
      className="mt-16 [perspective:1200px]"
    >
      <style>{`
        @keyframes mf-flame-drift-a {
          0%, 100% {
            transform: translate3d(-5%, 4%, 0) scale(1);
            opacity: 0.84;
          }
          50% {
            transform: translate3d(8%, -7%, 0) scale(1.12);
            opacity: 1;
          }
        }
        @keyframes mf-flame-drift-b {
          0%, 100% {
            transform: translate3d(6%, -4%, 0) scale(1.06);
            opacity: 0.68;
          }
          50% {
            transform: translate3d(-10%, 6%, 0) scale(0.95);
            opacity: 0.92;
          }
        }
        @keyframes mf-editorial-reveal {
          0% {
            opacity: 0;
            filter: blur(10px);
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            filter: blur(0);
            transform: translateY(0);
          }
        }
      `}</style>

      <div
        className={`rounded-[28px] border border-border bg-white/75 p-3 shadow-[0_24px_70px_rgba(14,15,18,0.07)] backdrop-blur-sm transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-4 ${
          revealed
            ? "translate-y-0 scale-100 opacity-100 [transform:rotateX(0deg)]"
            : "translate-y-7 scale-[0.98] opacity-0 [transform:rotateX(7deg)]"
        }`}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Hero Card: Pure Editorial Flame-Orange Silk + Minimal Live Switcher */}
          <div
            ref={heroCardRef}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={() => setPointer((prev) => ({ ...prev, inside: false }))}
            className="bg-flame-mesh group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[22px] p-6 text-white shadow-[0_20px_48px_rgba(255,84,33,0.22),inset_0_1px_0_rgba(255,255,255,0.26)] sm:p-7 lg:col-span-5"
          >
            {/* Layer 1: Smooth Drifting Flame-Orange & Ember Plumes (No Grid / Checks) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-transform duration-700 ease-out"
              style={{
                transform: `translate3d(${fogShiftX}px, ${fogShiftY}px, 0)`,
              }}
            >
              <div
                style={{
                  animation: "mf-flame-drift-a 12s ease-in-out infinite",
                  background:
                    "radial-gradient(ellipse 72% 66% at 80% 24%, #ff9a66 0%, #ff5421 48%, transparent 78%)",
                }}
                className="absolute -inset-10 blur-[28px]"
              />

              <div
                style={{
                  animation: "mf-flame-drift-b 15s ease-in-out infinite",
                  background:
                    "radial-gradient(ellipse 64% 58% at 72% 88%, #ffb282 0%, rgba(255, 84, 33, 0.65) 45%, transparent 76%)",
                }}
                className="absolute -inset-10 blur-[32px]"
              />

              {/* Subtle Obsidian Depth Anchor (Bottom-Left) */}
              <div
                style={{
                  background:
                    "radial-gradient(ellipse 68% 72% at 6% 94%, rgba(14, 11, 10, 0.74) 0%, rgba(24, 13, 9, 0.32) 48%, transparent 78%)",
                }}
                className="absolute -inset-6 blur-[20px]"
              />
            </div>

            {/* Layer 2: Soft Interactive Cursor Light Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: pointer.inside ? 1 : 0,
                background: `radial-gradient(280px circle at ${pointer.x}% ${pointer.y}%, rgba(255, 240, 228, 0.16), transparent 70%)`,
              }}
            />

            {/* Layer 3: Ultra-Fine Film Grain */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09] mix-blend-overlay"
            >
              <filter id={`mf-grain-${uid}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.82"
                  numOctaves="3"
                  stitchTiles="stitch"
                />
              </filter>
              <rect
                width="100%"
                height="100%"
                filter={`url(#mf-grain-${uid})`}
              />
            </svg>

            {/* Layer 4: Top Razor-Thin Specular Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />

            {/* Top Editorial Headline */}
            <div className="relative z-10 max-w-[300px]">
              <h2
                className="text-[38px] font-normal leading-[0.98] tracking-[-0.03em] text-white drop-shadow-[0_2px_14px_rgba(20,10,6,0.2)] sm:text-[44px]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                <span
                  className="block"
                  style={{
                    animation:
                      "mf-editorial-reveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                  }}
                >
                  Campaigns for
                </span>
                <span
                  className="block opacity-0"
                  style={{
                    animation:
                      "mf-editorial-reveal 0.95s cubic-bezier(0.16, 1, 0.3, 1) 180ms forwards",
                  }}
                >
                  <span className="italic text-white/75">obsessive</span>{" "}
                  <span>builders</span>
                </span>
              </h2>
            </div>

            {/* Bottom Editorial Output Strip (Clean Hairline, Zero Logo Clutter) */}
            <div className="relative z-10 mt-14 border-t border-white/20 pt-4">
              <div className="flex items-end justify-between gap-4">
                {/* Smooth Cross-Fading Output Details */}
                <div className="grid min-w-0 flex-1">
                  {PIPELINE_ITEMS.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <div
                        key={item.id}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 transition-all duration-500 ease-out ${
                          isActive
                            ? "translate-y-0 opacity-100 blur-0"
                            : "pointer-events-none translate-y-2 opacity-0 blur-[4px]"
                        }`}
                      >
                        <p className="text-sm font-semibold tracking-tight text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-white/75">
                          {item.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Minimalist Interactive 01 / 02 / 03 Index */}
                <div className="flex shrink-0 items-center gap-3">
                  {PIPELINE_ITEMS.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className="group/step relative cursor-pointer pb-1.5 font-mono text-[11px] font-medium transition-colors"
                      >
                        <span
                          className={
                            isActive
                              ? "text-white"
                              : "text-white/45 group-hover/step:text-white/80"
                          }
                        >
                          {item.step}
                        </span>
                        <span
                          className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-white transition-all duration-500 ${
                            isActive
                              ? "scale-x-100 opacity-100"
                              : "scale-x-0 opacity-0"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Bento Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {/* Multi-Format Card */}
            <div className="bento-card group flex flex-col justify-between p-5 transition duration-300 hover:-translate-y-0.5 hover:border-navy/20">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white transition duration-300 group-hover:bg-coral">
                  <Layers size={17} />
                </div>
                <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-semibold text-teal">
                  Ready
                </span>
              </div>
              <div className="mt-6">
                <p className="text-sm font-bold text-navy">
                  Multi-Format Assets
                </p>
                <p className="mt-1 text-xs text-muted">
                  Long-form SEO articles, LinkedIn threads, X posts, and
                  Instagram captions synced to one product.
                </p>
              </div>
            </div>

            {/* Live Synced Auto-Publisher Card */}
            <div className="flex flex-col justify-between rounded-[24px] bg-navy-dark p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70">
                  Auto-Publisher
                </span>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Queue Active
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                {PIPELINE_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  const isDone = idx < activeIdx;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-3 py-2 text-left text-xs transition-all duration-500 ${
                        isActive
                          ? "border-coral/50 bg-white/[0.1] text-white shadow-[0_0_18px_rgba(255,84,33,0.14)]"
                          : isDone
                            ? "border-white/10 bg-white/[0.06] text-white/95"
                            : "border-transparent bg-white/[0.03] text-white/55 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-coral/40 via-coral to-amber-300 transition-opacity duration-500 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      <span className="relative truncate pr-2">
                        {item.label}
                      </span>

                      <span className="relative flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
                        {isDone ? (
                          <>
                            <span className="text-emerald-400">Live</span>
                            <CheckCircle2 size={14} className="text-coral" />
                          </>
                        ) : isActive ? (
                          <>
                            <span className="text-coral">Sending</span>
                            <LoaderCircle
                              size={13}
                              className="animate-spin text-coral"
                            />
                          </>
                        ) : (
                          <>
                            <span className="text-white/40">Queued</span>
                            <Clock size={13} className="text-white/35" />
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* OAuth Channels Bar */}
            <div
              id="channels"
              className="bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:col-span-2"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                <Globe size={15} className="text-coral" />
                Direct OAuth Publishing
              </div>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.map((ch) => (
                  <span
                    key={ch}
                    className="rounded-full border border-border bg-surface-subtle px-3 py-1 text-[11px] font-semibold text-muted transition hover:-translate-y-0.5 hover:border-coral/40 hover:text-navy"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}