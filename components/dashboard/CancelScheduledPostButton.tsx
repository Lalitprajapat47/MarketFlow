"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { cancelScheduledPost } from "@/app/dashboard/scheduler/actions";

export function CancelScheduledPostButton({ postId }: { postId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => cancelScheduledPost(postId))}
      disabled={isPending}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-coral-soft hover:text-coral disabled:opacity-60"
    >
      <X size={12} />
      {isPending ? "Canceling…" : "Cancel"}
    </button>
  );
}
