"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle, Search } from "lucide-react";

export function Topbar({ name }: { name: string }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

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
    <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6 lg:px-8">
      <div className="flex h-16 items-center justify-between gap-4 rounded-2xl border border-border bg-white/85 px-4 shadow-[0_2px_12px_rgba(17,18,21,0.03)] backdrop-blur-md sm:px-5">
        {/* Left: Search Pill (Desktop) + Greeting */}
        <div className="flex min-w-0 items-center gap-4 pl-10 md:pl-0">
          <div className="hidden items-center gap-2.5 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-sm text-muted sm:flex lg:w-72">
            <Search size={15} className="text-muted-light" />
            <span className="truncate text-xs text-muted-light">
              Search campaigns, posts...
            </span>
            <kbd className="ml-auto rounded-md border border-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted">
              ⌘K
            </kbd>
          </div>
          <p className="truncate text-sm text-muted md:hidden">
            Hi, <span className="font-semibold text-navy">{name}</span>
          </p>
        </div>

        {/* Right: User Pill + Logout */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2.5 rounded-full border border-border bg-surface-subtle py-1 pl-1.5 pr-3.5 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
              {initials || "U"}
            </div>
            <span className="max-w-[140px] truncate text-xs font-semibold text-navy">
              {name}
            </span>
          </div>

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
  );
}