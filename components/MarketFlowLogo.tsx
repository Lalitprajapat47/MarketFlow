"use client";

import { useId } from "react";

interface MarketFlowLogoProps {
  size?: number;
  showWordmark?: boolean;
  darkText?: boolean;
}

export default function MarketFlowLogo({
  size = 38,
  showWordmark = true,
  darkText = true,
}: MarketFlowLogoProps) {
  const uid = useId().replace(/:/g, "");
  const maskId = `mai-mask-${uid}`;
  const metalId = `mai-metal-${uid}`;
  const sheenId = `mai-sheen-${uid}`;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Dark obsidian icon tile so chromatic sheen pops on both light & dark navbars */}
      <div
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center overflow-hidden rounded-xl bg-[#090b0f] ring-1 ring-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
      >
        <svg
          viewBox="0 0 124 88"
          className="h-[74%] w-[74%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="MarketFlow AI Logo"
        >
          <defs>
            {/* Base brushed metallic silver-obsidian finish */}
            <linearGradient id={metalId} x1="0" y1="0" x2="124" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f3f4f6" />
              <stop offset="38%" stopColor="#6b7280" />
              <stop offset="68%" stopColor="#d1d5db" />
              <stop offset="100%" stopColor="#374151" />
            </linearGradient>

            {/* Animated iridescent chromatic sheen (Blue -> White Core -> Flame Orange) */}
            <linearGradient id={sheenId} x1="-40" y1="-20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0" />
              <stop offset="30%" stopColor="#2563eb" stopOpacity="0" />
              <stop offset="42%" stopColor="#3b82f6" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="58%" stopColor="#ff5421" stopOpacity="1" />
              <stop offset="68%" stopColor="#fb923c" stopOpacity="0.65" />
              <stop offset="80%" stopColor="#ff5421" stopOpacity="0" />
              <stop offset="100%" stopColor="#ff5421" stopOpacity="0" />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-130 -60"
                to="160 80"
                dur="3.2s"
                repeatCount="indefinite"
              />
            </linearGradient>

            {/* Interlocking MAi monogram shape mask */}
            <mask id={maskId}>
              <g
                stroke="#ffffff"
                strokeWidth="10.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* M + A fused path */}
                <path d="M 16 72 L 16 19 L 42 55 L 61 19 L 83 72" />
                {/* Stylized A top overhang + crossbar */}
                <path d="M 61 19 L 76 19" />
                <path d="M 42 55 L 75 55" />
                {/* Lower left foot completing the A */}
                <path d="M 35 72 L 42 55" />
              </g>
              {/* Stylized lowercase i */}
              <rect x="98" y="14" width="12" height="10.5" rx="3" fill="#ffffff" />
              <rect x="98" y="32" width="12" height="45" rx="3.5" fill="#ffffff" />
            </mask>
          </defs>

          {/* Layer 1: Metallic chrome base */}
          <rect width="124" height="88" fill={`url(#${metalId})`} mask={`url(#${maskId})`} />

          {/* Layer 2: Sweeping prismatic light reflection */}
          <rect width="124" height="88" fill={`url(#${sheenId})`} mask={`url(#${maskId})`} />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={`text-[17px] font-bold tracking-tight ${
            darkText ? "text-[#111318]" : "text-white"
          }`}
        >
          MarketFlow <span className="text-[#ff5421]">AI</span>
        </span>
      )}
    </div>
  );
}