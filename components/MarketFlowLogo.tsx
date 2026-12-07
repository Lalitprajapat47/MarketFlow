import { useId } from "react";

interface MarketFlowLogoProps {
  size?: number;
  showWordmark?: boolean;
  darkText?: boolean;
}

const MAI_PATHS = [
  // Piece 1: Bold M left leg + sweeping diagonal into A crossbar + A right leg
  "M 8 14 Q 8 10 12 10 L 18 10 Q 22 10 24.5 13.5 L 53 53 Q 56 57 61 57 L 73 57 L 65 40 Q 63.5 36 66.5 33.5 Q 70.5 30.5 74 35 L 97.5 85.5 Q 99 90 94 90 L 86.5 90 Q 83 90 81.5 86.5 L 76 72 L 52.5 72 Q 46 72 42 66.5 L 21 37 L 21 86 Q 21 90 17 90 L 12 90 Q 8 90 8 86 Z",
  // Piece 2: Detached lower-left slanted foot of A
  "M 35.5 70.5 Q 37 67.5 40 69.5 L 45.5 73.5 Q 48 75.5 46.8 78.5 L 42.2 87.5 Q 41 90 38 90 L 30.5 90 Q 27.5 90 28.8 86.5 Z",
  // Piece 3: Upper A diagonal rising into horizontal top bar
  "M 46.5 37 L 56.5 13.5 Q 58 10 62 10 L 89 10 Q 93 10 93 14 L 93 18 Q 93 22 89 22 L 67 22 L 58.5 44.5 Q 57 48.2 53.5 45.8 L 47.5 41.5 Q 45.2 39.8 46.5 37 Z",
];

export default function MarketFlowLogo({
  size = 36,
  showWordmark = true,
  darkText = false,
}: MarketFlowLogoProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  const clipId = `mf-clip-${uid}`;
  const baseGradId = `mf-base-${uid}`;
  const sweepGradId = `mf-sweep-${uid}`;
  const rimGradId = `mf-rim-${uid}`;
  const blurId = `mf-blur-${uid}`;

  const svgWidth = Math.round(size * 1.24);

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={svgWidth}
        height={size}
        viewBox="0 0 124 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${
          darkText
            ? "drop-shadow-[0_2px_6px_rgba(14,15,18,0.16)]"
            : "drop-shadow-[0_0_10px_rgba(255,94,33,0.24)]"
        }`}
        aria-hidden="true"
      >
        <defs>
          {/* Exact MAi Clip Path */}
          <clipPath id={clipId}>
            {MAI_PATHS.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
            <rect x="101" y="10" width="15" height="12" rx="3.5" />
            <rect x="101" y="31" width="15" height="59" rx="3.5" />
          </clipPath>

          {/* Soft Internal Optical Blur */}
          <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>

          {/* Crisp Metallic Base Gradient */}
          <linearGradient
            id={baseGradId}
            x1="8"
            y1="10"
            x2="116"
            y2="92"
            gradientUnits="userSpaceOnUse"
          >
            {darkText ? (
              <>
                <stop offset="0%" stopColor="#141824" />
                <stop offset="38%" stopColor="#2B3347" />
                <stop offset="56%" stopColor="#525F7A" />
                <stop offset="78%" stopColor="#1E2433" />
                <stop offset="100%" stopColor="#10131C" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#353D52" />
                <stop offset="32%" stopColor="#A5B2C7" />
                <stop offset="54%" stopColor="#EDF2F9" />
                <stop offset="76%" stopColor="#626D85" />
                <stop offset="100%" stopColor="#262C3D" />
              </>
            )}
          </linearGradient>

          {/* Slower Continuous Chromatic Prism Beam (No Dead Pause) */}
          <linearGradient
            id={sweepGradId}
            x1="-45"
            y1="0"
            x2="45"
            y2="55"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0" />
            <stop offset="22%" stopColor="#2563EB" stopOpacity="0.9" />
            <stop offset="36%" stopColor="#7DD3FC" stopOpacity="0.95" />
            <stop offset="49%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="61%" stopColor="#FF9E57" stopOpacity="0.98" />
            <stop offset="74%" stopColor="#FF5421" stopOpacity="0.95" />
            <stop offset="88%" stopColor="#7C2D12" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-85 -18; 175 38"
              dur="6.5s"
              repeatCount="indefinite"
            />
          </linearGradient>

          {/* Animated Specular Rim Highlight */}
          <linearGradient
            id={rimGradId}
            x1="-35"
            y1="90"
            x2="45"
            y2="10"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="30%" stopColor="#3B82F6" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="66%" stopColor="#FF5421" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-80 18; 180 -28"
              dur="6.5s"
              begin="0.2s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>

        {/* Layer 1: Metallic Titanium / Chrome Body */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="124" height="100" fill={`url(#${baseGradId})`} />

          {/* Layer 2: Crisp Chromatic Light Sweep */}
          <rect
            x="-20"
            y="-20"
            width="164"
            height="140"
            fill={`url(#${sweepGradId})`}
            filter={`url(#${blurId})`}
          />
        </g>

        {/* Layer 3: Crisp Chromatic Edge Rim */}
        <g
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          {MAI_PATHS.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
          <rect x="101" y="10" width="15" height="12" rx="3.5" />
          <rect x="101" y="31" width="15" height="59" rx="3.5" />
        </g>
      </svg>

      {showWordmark && (
        <span
          className={`text-[17px] font-bold tracking-tight ${
            darkText ? "text-navy" : "text-white"
          }`}
        >
          MarketFlow <span className="text-coral">AI</span>
        </span>
      )}
    </span>
  );
}