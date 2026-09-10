import Link from "next/link";
import { CalendarClock } from "lucide-react";
import type { ScheduledPost, Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { CancelScheduledPostButton } from "@/components/dashboard/CancelScheduledPostButton";

const statusStyles: Record<string, string> = {
  PENDING: "bg-coral-soft text-coral",
  PUBLISHED: "bg-teal-soft text-teal",
  FAILED: "bg-coral-soft text-coral",
};

const platformLabels: Record<string, string> = {
  LINKEDIN: "LinkedIn",
  X: "X",
  WORDPRESS: "WordPress",
};

export default async function SchedulerPage() {
  const session = await getSession();

  const posts = await prisma.scheduledPost.findMany({
    where: { campaign: { userId: session!.sub } },
    include: { campaign: true },
    orderBy: { scheduledAt: "asc" },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-navy">
            Scheduler
          </h1>
          <p className="mt-1 text-sm text-muted">
            Queue generated content to publish automatically at a chosen
            time.
          </p>
        </div>
        <Link
          href="/dashboard/scheduler/new"
          className="rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          + Schedule a post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-soft text-teal">
            <CalendarClock size={22} />
          </div>
          <p className="mb-1 font-medium text-navy">Nothing scheduled yet</p>
          <p className="mb-4 max-w-sm text-sm text-muted">
            Generate content for a campaign, then schedule it to publish to
            LinkedIn, X or WordPress at a specific time.
          </p>
          <Link
            href="/dashboard/scheduler/new"
            className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
          >
            + Schedule a post
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Campaign</th>
                <th className="px-5 py-3 font-semibold">Platform</th>
                <th className="px-5 py-3 font-semibold">Scheduled for</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((post: ScheduledPost & { campaign: Campaign }) => (
                <tr key={post.id}>
                  <td className="px-5 py-3 font-medium text-navy">
                    {post.campaign.productName}
                  </td>
                  <td className="px-5 py-3 text-foreground">
                    {platformLabels[post.platform]}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {post.scheduledAt.toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        statusStyles[post.status]
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {post.status === "PENDING" && (
                      <CancelScheduledPostButton postId={post.id} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
