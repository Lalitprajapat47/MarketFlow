import Link from "next/link";
import Image from "next/image";
import type { Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const statusStyles: Record<string, string> = {
  DRAFT: "bg-border text-muted",
  QUEUED: "bg-coral-soft text-coral",
  GENERATING: "bg-coral-soft text-coral",
  READY: "bg-teal-soft text-teal",
  FAILED: "bg-coral-soft text-coral",
};

export default async function CampaignsPage() {
  const session = await getSession();
  const campaigns = await prisma.campaign.findMany({
    where: { userId: session!.sub },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-navy">
            Campaigns
          </h1>
          <p className="mt-1 text-sm text-muted">
            Every product you&apos;ve queued for a marketing campaign.
          </p>
        </div>
        <Link
          href="/dashboard/campaigns/new"
          className="rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          + New campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white py-16 text-center">
          <p className="mb-1 font-medium text-navy">No campaigns yet</p>
          <p className="mb-4 text-sm text-muted">
            Create your first campaign to see it here.
          </p>
          <Link
            href="/dashboard/campaigns/new"
            className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-dark"
          >
            + New campaign
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c: Campaign) => (
            <Link
              href={`/dashboard/campaigns/${c.id}`}
              key={c.id}
              className="block rounded-2xl border border-border bg-white p-5 transition hover:border-navy hover:shadow-sm"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {c.imageUrl ? (
                    <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-border">
                      <Image
                        src={c.imageUrl}
                        alt={c.productName}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                  <h3 className="font-semibold text-navy">{c.productName}</h3>
                </div>
                <span
                  className={`flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    statusStyles[c.status]
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <p className="mb-3 line-clamp-2 text-sm text-muted">
                {c.description}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-light">
                <span>{c.audience || "General audience"}</span>
                <span>{c.createdAt.toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
