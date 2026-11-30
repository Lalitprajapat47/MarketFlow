
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle } from "lucide-react";

export function Topbar({ name }: { name: string }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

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
    <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:px-8">
      <p className="truncate text-sm text-muted">
        Welcome back,{" "}
        <span className="font-semibold text-navy">{name}</span>
      </p>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        aria-label="Log out"
        className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-coral hover:bg-coral-soft hover:text-coral disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? (
          <LoaderCircle size={15} className="animate-spin" />
        ) : (
          <LogOut size={15} />
        )}
        <span>{loggingOut ? "Logging out..." : "Log out"}</span>
      </button>
    </header>
  );
}
