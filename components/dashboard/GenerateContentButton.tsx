"use client";

import { Sparkles, RefreshCw, Loader2 } from "lucide-react";

export function GenerateContentButton({
  hasContent,
  isRunning,
  disabled,
  onClick,
}: {
  hasContent: boolean;
  isRunning: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isRunning}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isRunning ? (
        <Loader2 size={16} className="animate-spin" />
      ) : hasContent ? (
        <RefreshCw size={16} />
      ) : (
        <Sparkles size={16} />
      )}
      {isRunning
        ? "Generating…"
        : hasContent
          ? "Regenerate content"
          : "Generate content"}
    </button>
  );
}