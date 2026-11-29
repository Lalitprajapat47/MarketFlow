"use client";

import { useState } from "react";
import { retryScheduledPost } from "@/app/dashboard/scheduler/actions";

export function RetryScheduledPostButton({
  postId,
}: {
  postId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRetry() {
    setLoading(true);
    setError("");

    try {
      await retryScheduledPost(postId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Retry failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleRetry}
        disabled={loading}
        className="rounded-lg border border-coral px-4 py-2 text-sm font-semibold text-coral hover:bg-coral-soft disabled:opacity-50"
      >
        {loading ? "Retrying..." : "Retry Publish"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-coral">{error}</p>
      )}
    </div>
  );
}