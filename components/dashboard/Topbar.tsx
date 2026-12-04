"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LogOut,
  LoaderCircle,
  Search,
  LayoutDashboard,
  Megaphone,
  PlusCircle,
  CalendarClock,
  BarChart3,
  Plug,
  Settings,
  ArrowUpRight,
  CornerDownLeft,
  X,
  Sparkles,
} from "lucide-react";

type CommandItem = {
  label: string;
  description: string;
  href: string;
  group: "Quick Actions" | "Workspace";
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

const COMMAND_ITEMS: CommandItem[] = [
  {
    label: "Create New Campaign",
    description: "Start a fresh AI product brief, blog & banner",
    href: "/dashboard/campaigns/new",
    group: "Quick Actions",
    keywords: "new create product ai generate blog banner",
    icon: PlusCircle,
  },
  {
    label: "Schedule a Post",
    description: "Queue a generated campaign post to social channels",
    href: "/dashboard/scheduler/new",
    group: "Quick Actions",
    keywords: "schedule publish queue post time linkedin x instagram wordpress",
    icon: Sparkles,
  },
  {
    label: "Overview",
    description: "Workspace KPIs, recent campaigns & pipeline",
    href: "/dashboard",
    group: "Workspace",
    keywords: "home dashboard overview stats summary",
    icon: LayoutDashboard,
  },
  {
    label: "Campaigns",
    description: "Browse and manage all AI product campaigns",
    href: "/dashboard/campaigns",
    group: "Workspace",
    keywords: "campaigns products drafts ready content",
    icon: Megaphone,
  },
  {
    label: "Publishing Queue",
    description: "Track pending, live & failed scheduled posts",
    href: "/dashboard/scheduler",
    group: "Workspace",
    keywords: "scheduler history queue posts pending published failed",
    icon: CalendarClock,
  },
  {
    label: "Analytics",
    description: "7-day publishing velocity & delivery rate",
    href: "/dashboard/analytics",
    group: "Workspace",
    keywords: "analytics charts metrics performance delivery rate",
    icon: BarChart3,
  },
  {
    label: "Integrations",
    description: "Connect LinkedIn, X, Instagram & WordPress",
    href: "/dashboard/integrations",
    group: "Workspace",
    keywords: "integrations oauth connect accounts linkedin twitter instagram wordpress",
    icon: Plug,
  },
  {
    label: "Settings",
    description: "Profile details, workspace ID & session security",
    href: "/dashboard/settings",
    group: "Workspace",
    keywords: "settings profile account email security",
    icon: Settings,
  },
];

export function Topbar({ name }: { name: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIndex(0);
          }
          return next;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (paletteOpen) {
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [paletteOpen]);

  function openPalette() {
    setQuery("");
    setActiveIndex(0);
    setPaletteOpen(true);
  }

  function closePalette() {
    setPaletteOpen(false);
    setQuery("");
  }

  function navigateTo(href: string) {
    closePalette();
    router.push(href);
  }

  function handlePaletteKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      closePalette();
      return;
    }

    if (filteredItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev === 0 ? filteredItems.length - 1 : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredItems[activeIndex];
      if (target) {
        navigateTo(target.href);
      }
    }
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-white/85 px-4 shadow-[0_4px_20px_rgba(14,15,18,0.04)] backdrop-blur-md sm:px-5">
          {/* Left: Interactive Search Trigger + Mobile Greeting */}
          <div className="flex min-w-0 items-center gap-3 pl-11 md:pl-0">
            <button
              type="button"
              onClick={openPalette}
              className="group hidden items-center gap-2.5 rounded-full border border-border bg-surface-subtle px-3.5 py-2 text-left transition hover:border-navy/25 hover:bg-white sm:flex lg:w-80"
            >
              <Search
                size={15}
                className="shrink-0 text-muted-light transition group-hover:text-coral"
              />
              <span className="truncate text-xs font-medium text-muted-light transition group-hover:text-muted">
                Jump to campaigns, scheduler, settings...
              </span>
              <kbd className="ml-auto rounded-md border border-border bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted shadow-2xs">
                ⌘K
              </kbd>
            </button>

            <p className="truncate text-sm text-muted sm:hidden">
              Hi, <span className="font-semibold text-navy">{name}</span>
            </p>
          </div>

          {/* Right: Mobile Search + Profile Link + Logout */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Quick search"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted transition hover:border-navy/25 hover:text-navy sm:hidden"
            >
              <Search size={15} />
            </button>

            <Link
              href="/dashboard/settings"
              title="Account settings"
              className={`hidden items-center gap-2.5 rounded-full border py-1 pl-1.5 pr-3.5 transition sm:flex ${
                pathname === "/dashboard/settings"
                  ? "border-coral/40 bg-coral-soft/60"
                  : "border-border bg-surface-subtle hover:border-navy/25 hover:bg-white"
              }`}
            >
              <div className="bg-flame-mesh flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-2xs">
                {initials || "U"}
              </div>
              <span className="max-w-[140px] truncate text-xs font-semibold text-navy">
                {name}
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Log out"
              className="inline-flex flex-shrink-0 items-center gap-2 rounded-full border border-border bg-white px-3.5 py-2 text-xs font-semibold text-muted transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <LogOut size={14} />
              )}
              <span className="hidden sm:inline">
                {loggingOut ? "Signing out..." : "Log out"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Command Palette Modal (⌘K / Ctrl+K) */}
      {paletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-navy-dark/50 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={closePalette}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-[24px] border border-border bg-white shadow-[0_24px_70px_rgba(14,15,18,0.28)]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Search size={17} className="shrink-0 text-coral" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Type a page or action (e.g. new campaign, analytics)..."
                className="w-full bg-transparent text-sm text-navy outline-none placeholder:text-muted-light"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="rounded-lg p-1 text-muted transition hover:bg-surface-subtle hover:text-navy"
              >
                <X size={16} />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-navy">
                    No matching workspace route
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Try searching for campaigns, scheduler, analytics, or
                    integrations.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredItems.map((item, idx) => {
                    const Icon = item.icon;
                    const isSelected = idx === activeIndex;
                    const isCurrent = pathname === item.href;

                    return (
                      <button
                        key={item.href}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateTo(item.href)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                          isSelected
                            ? "bg-navy-dark text-white"
                            : "text-navy hover:bg-surface-subtle"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isSelected
                                ? "bg-white/10 text-coral"
                                : "bg-surface-subtle text-navy"
                            }`}
                          >
                            <Icon size={16} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-xs font-bold">
                                {item.label}
                              </p>
                              {isCurrent && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                                    isSelected
                                      ? "bg-coral/25 text-coral"
                                      : "bg-coral-soft text-coral"
                                  }`}
                                >
                                  Current
                                </span>
                              )}
                            </div>
                            <p
                              className={`truncate text-[11px] ${
                                isSelected ? "text-white/65" : "text-muted"
                              }`}
                            >
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/80">
                              <CornerDownLeft size={10} />
                            </span>
                          ) : (
                            <ArrowUpRight
                              size={14}
                              className="text-muted-light"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-border bg-surface-subtle/60 px-4 py-2.5 text-[11px] text-muted">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border bg-white px-1 py-0.5 font-mono text-[10px]">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border bg-white px-1 py-0.5 font-mono text-[10px]">
                    ↵
                  </kbd>
                  Open
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-border bg-white px-1 py-0.5 font-mono text-[10px]">
                  ESC
                </kbd>
                Close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}