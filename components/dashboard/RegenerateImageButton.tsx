"use client";

import { Image as ImageIcon, Loader2 } from "lucide-react";

export function RegenerateImageButton({
  isRunning,
  disabled,
  onClick,
}: {
  isRunning: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isRunning}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isRunning ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <ImageIcon size={16} />
      )}
      {isRunning ? "Regenerating…" : "Regenerate image only"}
    </button>
  );
}