"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function Topbar({ name }: { name: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-border bg-white px-8">
      <p className="text-sm text-muted">
        Welcome back, <span className="font-medium text-navy">{name}</span>
      </p>
      <button
        onClick={handleLogout}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted hover:bg-background hover:text-navy"
      >
        <LogOut size={15} />
        Log out
      </button>
    </header>
  );
}
