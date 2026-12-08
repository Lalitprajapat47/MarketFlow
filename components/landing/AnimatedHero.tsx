"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const MORPH_PHRASES = [
  "entire campaign.",
  "full SEO blog.",
  "social launch.",
  "studio banner.",
];

export function AnimatedHero({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 35, visible: false });
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % MORPH_PHRASES.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  function handleHeroMouseMove(e: React.MouseEvent<HTMLElement>) {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, visible: true });
  }

  function handleMagneticMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
    setMagOffset({
      x: Math.max(-7, Math.min(7, dx)),
      y: Math.max(-5, Math.min(5, dy)),
    });
  }

  function resetMagnetic() {
    setMagOffset({ x: 0, y: 0 });
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, visible: false }))}
      className="relative mx-auto max-w-4xl py-2 text-center"
    >
      {/* Interactive Warm Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-16 -inset-y-12 -z-10 transition-opacity duration-500"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(460px circle at ${spotlight.x}% ${spotlight.y}%, rgba(255, 84, 33, 0.09), transparent 68%)`,
        }}
      />

      {/* Minimal Hairline Eyebrow */}
      <div
        className="animate-hero-in inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted"
        style={{ animationDelay: "0ms" }}
      >
        <span className="h-px w-6 bg-border" />
        <span>Campaign Automation Studio</span>
        <span className="h-px w-6 bg-border" />
      </div>

      {/* Mixed-Font Kinetic Blur-Morph Headline */}
      <h1
        className="animate-hero-in mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-navy sm:text-6xl lg:text-[68px]"
        style={{
          fontFamily: "var(--font-display)",
          animationDelay: "90ms",
        }}
      >
        Describe your product once.
        <br />
        <span>Ship the </span>
        <span className="relative inline-grid align-bottom text-left">
          {MORPH_PHRASES.map((phrase, idx) => {
            const isActive = idx === phraseIndex;
            const isPrev =
              idx ===
              (phraseIndex - 1 + MORPH_PHRASES.length) % MORPH_PHRASES.length;

            return (
              <span
                key={phrase}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 whitespace-nowrap pr-2 font-normal italic tracking-[-0.01em] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive
                    ? "animate-flame-text translate-y-0 opacity-100 blur-0"
                    : isPrev
                      ? "-translate-y-4 text-coral opacity-0 blur-[8px]"
                      : "translate-y-4 text-coral opacity-0 blur-[8px]"
                }`}
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                {phrase}
              </span>
            );
          })}
        </span>
      </h1>

      {/* Crisp 2-Line Subtext */}
      <p
        className="animate-hero-in mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]"
        style={{ animationDelay: "180ms" }}
      >
        Turn a simple brief into an{" "}
        <span className="font-medium text-navy">SEO blog</span>,{" "}
        <span className="font-medium text-navy">social posts</span>, and a{" "}
        <span className="font-medium text-navy">studio banner</span>, then
        auto-publish across your channels on schedule.
      </p>

      {/* Magnetic Orbiting Border-Beam CTA Row */}
      <div
        className="animate-hero-in mt-9 flex flex-wrap items-center justify-center gap-3.5"
        style={{ animationDelay: "270ms" }}
      >
        <Link
          href={isLoggedIn ? "/dashboard" : "/register"}
          onMouseMove={handleMagneticMove}
          onMouseLeave={resetMagnetic}
          style={{
            transform: `translate3d(${magOffset.x}px, ${magOffset.y}px, 0)`,
          }}
          className="group relative inline-flex overflow-hidden rounded-full p-[1.5px] shadow-[0_12px_28px_rgba(14,15,18,0.18)] transition-transform duration-200 ease-out hover:shadow-[0_16px_34px_rgba(255,84,33,0.28)] active:scale-[0.98]"
        >
          {/* Orbiting Flame Light Beam */}
          <span
            aria-hidden="true"
            className="animate-border-beam pointer-events-none absolute inset-[-120%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_255deg,#ff5421_310deg,#ffb896_338deg,transparent_360deg)]"
          />

          <span className="relative inline-flex items-center gap-2 rounded-full bg-navy-dark px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-300 group-hover:bg-[#171920]">
            <span>
              {isLoggedIn ? "Go to Dashboard" : "Create your first campaign"}
            </span>
            <ArrowUpRight
              size={16}
              className="text-coral transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </Link>

        <Link
          href={isLoggedIn ? "/dashboard/campaigns/new" : "/login"}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-7 py-3.5 text-sm font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:bg-surface-subtle"
        >
          {isLoggedIn ? "+ New Campaign" : "Sign in to Studio"}
        </Link>
      </div>
    </section>
  );
}