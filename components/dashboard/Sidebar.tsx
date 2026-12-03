"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Megaphone,
  CalendarClock,
  Plug,
  Settings,
  BarChart3,
  Menu,
  X,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/dashboard/scheduler", label: "Scheduler", icon: CalendarClock },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/integrations", label: "Integrations", icon: Plug },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <Link
          href="/dashboard"
          onClick={() => setOpen(false)}
          className="mb-8 flex items-center gap-3 px-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral text-white shadow-[0_4px_14px_rgba(242,84,45,0.45)]">
            <Sparkles size={18} strokeWidth={2.2} />
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold tracking-tight text-white">
              MarketFlow
            </span>
            <span className="text-[11px] font-medium tracking-wide text-white/45">
              AI STUDIO
            </span>
          </div>
        </Link>

        {/* Section Label */}
        <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-white/30">
          Workspace
        </p>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1">
          {links.map((link) => {
            const active =
              link.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-white text-navy-dark shadow-sm"
                    : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <link.icon
                    size={17}
                    className={
                      active
                        ? "text-coral"
                        : "text-white/45 transition-colors group-hover:text-white"
                    }
                  />
                  {link.label}
                </span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Quick Action Card */}
      <div className="space-y-3">
        <Link
          href="/dashboard/campaigns/new"
          onClick={() => setOpen(false)}
          className="bg-flame-mesh group block rounded-2xl p-4 text-white transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              AI Engine
            </span>
            <ArrowUpRight
              size={15}
              className="text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
          <p className="text-sm font-semibold leading-snug">
            Launch New Campaign
          </p>
          <p className="mt-0.5 text-xs text-white/75">
            Blog, posts & banner in 1 click
          </p>
        </Link>

        <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-white/35">
          <span>MarketFlow AI</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            v2.0 Live
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Obsidian Sidebar */}
      <aside className="hidden h-screen w-[264px] flex-shrink-0 p-3 md:flex">
        <div className="flex h-full w-full flex-col rounded-[26px] bg-navy-dark px-4 py-5 shadow-[0_12px_36px_rgba(14,15,18,0.14)]">
          {navContent}
        </div>
      </aside>

      {/* Mobile Menu Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-dark text-white shadow-lg md:hidden"
      >
        <Menu size={19} />
      </button>

      {/* Mobile Overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy-dark px-4 py-5 shadow-2xl transition-transform duration-300 md:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="absolute right-4 top-5 rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>
        {navContent}
      </aside>
    </>
  );
}