"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";

export type IslandStatus = "idle" | "loading" | "success" | "error";

interface IslandDetail {
  status: IslandStatus;
  label?: string;
}

const ISLAND_EVENT = "mf-studio-island";

/**
 * Kisi bhi client component (jaise Generate button ya Log out) se
 * Dynamic Island ko manually trigger karne ke liye helper.
 */
export function triggerStudioStatus(status: IslandStatus, label?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<IslandDetail>(ISLAND_EVENT, {
      detail: { status, label },
    })
  );
}

function getRouteLabel(path: string): string {
  if (path.startsWith("/dashboard/campaigns/new")) {
    return "Opening Campaign Studio";
  }
  if (path.startsWith("/dashboard/campaigns/")) {
    return "Loading Campaign Studio";
  }
  if (path.startsWith("/dashboard/campaigns")) return "Opening Campaigns";
  if (path.startsWith("/dashboard/scheduler")) return "Opening Scheduler";
  if (path.startsWith("/dashboard/analytics")) return "Loading Analytics";
  if (path.startsWith("/dashboard/integrations")) return "Opening Integrations";
  if (path.startsWith("/dashboard/settings")) return "Opening Settings";
  if (path.startsWith("/dashboard")) return "Opening Workspace";
  if (path.startsWith("/about")) return "Opening About";
  if (path.startsWith("/login") || path.startsWith("/register")) {
    return "Opening Studio Access";
  }
  return "Loading Studio";
}

function DynamicIslandInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [status, setStatus] = useState<IslandStatus>("idle");
  const [label, setLabel] = useState("Loading Studio");

  const isNavActiveRef = useRef(false);
  const showDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimers() {
    if (showDelayRef.current) clearTimeout(showDelayRef.current);
    if (hideDelayRef.current) clearTimeout(hideDelayRef.current);
    if (safetyRef.current) clearTimeout(safetyRef.current);
  }

  // 1. Auto-detect any internal <Link> click
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;

      const currentFull = window.location.pathname + window.location.search;
      const nextFull = nextUrl.pathname + nextUrl.search;
      if (currentFull === nextFull) return;

      clearTimers();
      isNavActiveRef.current = true;
      const nextLabel = getRouteLabel(nextUrl.pathname);

      // Instant cached switches (<90ms) par flicker nahi hoga
      showDelayRef.current = setTimeout(() => {
        setLabel(nextLabel);
        setStatus("loading");
      }, 90);

      // Agar navigation cancel ya stuck ho jaye toh 8s mein auto-close
      safetyRef.current = setTimeout(() => {
        isNavActiveRef.current = false;
        setStatus("idle");
      }, 8000);
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  // 2. Listen for manual status triggers (e.g. AI generation / Log out)
  useEffect(() => {
    function handleCustomStatus(event: Event) {
      const custom = event as CustomEvent<IslandDetail>;
      const nextStatus = custom.detail?.status ?? "idle";
      const nextLabel = custom.detail?.label;

      clearTimers();
      isNavActiveRef.current = false;

      if (nextLabel) setLabel(nextLabel);
      setStatus(nextStatus);

      if (nextStatus === "success" || nextStatus === "error") {
        hideDelayRef.current = setTimeout(() => {
          setStatus("idle");
        }, 2000);
      }
    }

    window.addEventListener(ISLAND_EVENT, handleCustomStatus);
    return () => window.removeEventListener(ISLAND_EVENT, handleCustomStatus);
  }, []);

  // 3. Complete smoothly when route changes
  useEffect(() => {
    if (!isNavActiveRef.current) return;

    clearTimers();
    isNavActiveRef.current = false;

    setStatus((prev) => {
      if (prev === "loading") {
        hideDelayRef.current = setTimeout(() => {
          setStatus("idle");
        }, 420);
        return "success";
      }
      return "idle";
    });
  }, [routeKey]);

  const visible = status !== "idle";

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 left-1/2 z-[99998] -translate-x-1/2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-4 scale-95 opacity-0"
      }`}
    >
      <div className="relative flex items-center gap-2.5 overflow-hidden rounded-full border border-white/15 bg-[#0A0B0F]/95 px-4 py-2 text-xs font-medium text-white shadow-[0_18px_45px_rgba(10,11,15,0.42),0_0_24px_rgba(255,84,33,0.16)] backdrop-blur-xl">
        {/* Top razor-thin glass highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        {/* Status Icon */}
        {status === "loading" && (
          <LoaderCircle
            size={14}
            className="shrink-0 animate-spin text-[#ff5421]"
          />
        )}
        {status === "success" && (
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <Check size={11} strokeWidth={3} />
          </span>
        )}
        {status === "error" && (
          <AlertCircle size={14} className="shrink-0 text-rose-400" />
        )}

        <span className="whitespace-nowrap tracking-tight text-white/95">
          {status === "success" && label.startsWith("Opening")
            ? "Ready"
            : label}
        </span>

        {/* Bottom animated flame progress hairline while loading */}
        {status === "loading" && (
          <span
            aria-hidden="true"
            style={{ animation: "mf-island-sweep 1.2s ease-in-out infinite" }}
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#ff5421] to-amber-300"
          />
        )}
      </div>
    </div>
  );
}

export function GlobalFeedback() {
  return (
    <>
      <style>{`
        @keyframes mf-island-sweep {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(300%);
          }
        }
      `}</style>

      <NextTopLoader
        color="#ff5421"
        initialPosition={0.14}
        crawlSpeed={180}
        height={2}
        crawl={true}
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #ff5421, 0 0 4px #ff5421"
        zIndex={99999}
      />

      <Suspense fallback={null}>
        <DynamicIslandInner />
      </Suspense>

      <Toaster
        position="bottom-right"
        richColors
        toastOptions={{
          style: {
            background: "#0A0B0F",
            color: "#FFFFFF",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: "14px",
            fontSize: "13px",
          },
        }}
      />
    </>
  );
}