import Link from "next/link";
import { Megaphone, FileText, CalendarClock, CheckCircle2 } from "lucide-react";
import type { Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await getSession();
  const userId = session!.sub;

  const [campaignCount, generatedCount, scheduledCount, publishedCount] =
    await Promise.all([
      prisma.campaign.count({ where: { userId } }),
      prisma.campaignContent.count({ where: { campaign: { userId } } }),
      prisma.scheduledPost.count({
        where: { campaign: { userId }, status: "PENDING" },
      }),
      prisma.scheduledPost.count({
        where: { campaign: { userId }, status: "PUBLISHED" },
      }),
    ]);

  const stats = [
    { label: "Campaigns", value: campaignCount, icon: Megaphone },
    { label: "Generated content", value: generatedCount, icon: FileText },
    { label: "Scheduled", value: scheduledCount, icon: CalendarClock },
    { label: "Published", value: publishedCount, icon: CheckCircle2 },
  ];

  const recentCampaigns = await prisma.campaign.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-navy">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            An overview of your marketing campaigns.
          </p>
        </div>
        <Link
          href="/dashboard/campaigns/new"
          className="rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          + New campaign
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-teal-soft text-teal">
              <stat.icon size={17} />
            </div>
            <p className="font-serif text-2xl font-bold text-navy">
              {stat.value}
            </p>
            <p className="text-sm text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="mb-4 font-semibold text-navy">Recent campaigns</h2>
        {recentCampaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <p className="mb-1 text-sm font-medium text-navy">
              No campaigns yet
            </p>
            <p className="mb-4 text-sm text-muted">
              Create your first campaign to get started.
            </p>
            <Link
              href="/dashboard/campaigns/new"
              className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
            >
              + New campaign
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {recentCampaigns.map((c: Campaign) => (
              <li key={c.id}>
                <Link
                  href={`/dashboard/campaigns/${c.id}`}
                  className="flex items-center justify-between py-3 hover:opacity-80"
                >
                  <div>
                    <p className="font-medium text-navy">{c.productName}</p>
                    <p className="text-sm text-muted">{c.audience || "General audience"}</p>
                  </div>
                  <span className="rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
                    {c.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
