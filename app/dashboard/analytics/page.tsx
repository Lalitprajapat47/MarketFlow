
import { BarChart3, CheckCircle2, Clock3, AlertCircle, Send } from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const platforms = [
  { key: "INSTAGRAM", label: "Instagram" },
  { key: "LINKEDIN", label: "LinkedIn" },
  { key: "X", label: "X" },
  { key: "WORDPRESS", label: "WordPress" },
];

const statusStyles: Record<string, string> = {
  PUBLISHED: "bg-teal-500",
  FAILED: "bg-coral",
  PENDING: "bg-amber-500",
  PROCESSING: "bg-blue-500",
};

function getDayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session) return null;

  const posts = await prisma.scheduledPost.findMany({
    where: {
      campaign: { userId: session.sub },
    },
    select: {
      platform: true,
      status: true,
      scheduledAt: true,
      attempts: true,
    },
    orderBy: { scheduledAt: "asc" },
  });

  const total = posts.length;
  const published = posts.filter((p) => p.status === "PUBLISHED").length;
  const failed = posts.filter((p) => p.status === "FAILED").length;
  const pending = posts.filter((p) => p.status === "PENDING").length;
  const processing = posts.filter((p) => p.status === "PROCESSING").length;

  const completed = published + failed;
  const successRate =
    completed > 0 ? Math.round((published / completed) * 100) : 0;

  const platformStats = platforms.map((platform) => {
    const platformPosts = posts.filter(
      (post) => post.platform === platform.key
    );

    return {
      ...platform,
      total: platformPosts.length,
      published: platformPosts.filter((p) => p.status === "PUBLISHED").length,
      failed: platformPosts.filter((p) => p.status === "FAILED").length,
      pending: platformPosts.filter(
        (p) => p.status === "PENDING" || p.status === "PROCESSING"
      ).length,
    };
  });

  const today = new Date();
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });

  const dailyStats = lastSevenDays.map((date) => {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = posts.filter(
      (post) =>
        post.scheduledAt >= date && post.scheduledAt < nextDate
    ).length;

    return {
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      count,
    };
  });

  const maxDailyCount = Math.max(...dailyStats.map((d) => d.count), 1);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-serif text-2xl font-bold text-navy">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track your publishing performance across connected platforms.
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "Total Posts",
            value: total,
            icon: Send,
            color: "text-navy",
          },
          {
            label: "Published",
            value: published,
            icon: CheckCircle2,
            color: "text-teal",
          },
          {
            label: "Pending",
            value: pending + processing,
            icon: Clock3,
            color: "text-amber-600",
          },
          {
            label: "Failed",
            value: failed,
            icon: AlertCircle,
            color: "text-coral",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <div className={`mb-3 ${item.color}`}>
              <item.icon size={20} />
            </div>
            <p className="font-serif text-2xl font-bold text-navy">
              {item.value}
            </p>
            <p className="text-sm text-muted">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Success rate */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-navy">Publishing success rate</h2>
            <p className="mt-1 text-xs text-muted">
              Based on completed publishing attempts
            </p>
          </div>
          <span className="text-2xl font-bold text-teal">
            {successRate}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-teal-500 transition-all"
            style={{ width: `${successRate}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-muted">
          <span>{published} successful</span>
          <span>{failed} failed</span>
        </div>
      </div>

      {/* Daily activity */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="mb-6 flex items-center gap-2">
          <BarChart3 size={19} className="text-teal" />
          <div>
            <h2 className="font-semibold text-navy">
              Scheduled activity
            </h2>
            <p className="text-xs text-muted">
              Posts scheduled per day over the last 7 days
            </p>
          </div>
        </div>

        <div className="flex h-48 items-end justify-around gap-3">
          {dailyStats.map((day) => (
            <div
              key={day.label}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-xs font-semibold text-navy">
                {day.count}
              </span>
              <div className="flex h-36 w-full items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-lg bg-teal-500 transition-all"
                  style={{
                    height: `${Math.max(
                      (day.count / maxDailyCount) * 100,
                      day.count > 0 ? 5 : 0
                    )}%`,
                  }}
                />
              </div>
              <span className="text-xs text-muted">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Platform performance */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="mb-5 font-semibold text-navy">
          Platform performance
        </h2>

        <div className="space-y-5">
          {platformStats.map((platform) => (
            <div key={platform.key}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-navy">
                  {platform.label}
                </span>
                <span className="text-sm text-muted">
                  {platform.total} posts
                </span>
              </div>

              <div className="mb-2 flex h-2 overflow-hidden rounded-full bg-gray-100">
                {platform.total > 0 && (
                  <>
                    <div
                      className="bg-teal-500"
                      style={{
                        width: `${(platform.published / platform.total) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-coral"
                      style={{
                        width: `${(platform.failed / platform.total) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-amber-500"
                      style={{
                        width: `${(platform.pending / platform.total) * 100}%`,
                      }}
                    />
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span>{platform.published} published</span>
                <span>{platform.failed} failed</span>
                <span>{platform.pending} pending / processing</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 border-t border-border pt-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            Published
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-coral" />
            Failed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Pending
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="mb-3 font-semibold text-navy">Publishing summary</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted">Completed</p>
            <p className="mt-1 text-xl font-bold text-navy">{completed}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Total attempts</p>
            <p className="mt-1 text-xl font-bold text-navy">
              {posts.reduce((sum, post) => sum + post.attempts, 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">In progress</p>
            <p className="mt-1 text-xl font-bold text-blue-600">
              {processing}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
