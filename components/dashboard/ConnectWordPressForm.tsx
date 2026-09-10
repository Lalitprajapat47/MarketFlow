"use client";

import { useState, useTransition } from "react";
import { connectWordPress } from "@/app/dashboard/integrations/actions";

export function ConnectWordPressForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await connectWordPress(formData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to connect.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-2.5">
      <input
        name="siteUrl"
        required
        placeholder="https://yourblog.com"
        className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs outline-none focus:border-navy focus:ring-1 focus:ring-navy"
      />
      <input
        name="username"
        required
        placeholder="WordPress username"
        className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs outline-none focus:border-navy focus:ring-1 focus:ring-navy"
      />
      <input
        name="appPassword"
        required
        type="password"
        placeholder="Application password"
        className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs outline-none focus:border-navy focus:ring-1 focus:ring-navy"
      />
      {error && <p className="text-xs text-coral">{error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg border border-border py-2 text-sm font-medium text-navy hover:bg-background disabled:opacity-60"
      >
        {isPending ? "Connecting…" : "Connect"}
      </button>
    </form>
  );
}
