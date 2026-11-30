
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
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
            Campaigns
          </h1>
          <p className="mt-1 text-sm text-muted">
            Every product you&apos;ve queued for a marketing campaign.
          </p>
        </div>

        <Link
          href="/dashboard/campaigns/new"
          className="inline-flex w-full items-center justify-center rounded-lg bg-coral px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto sm:shrink-0"
        >
          + New campaign
        </Link>
      </div>

      {/* Empty State */}
      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-5 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-background">
            <span className="text-2xl">📋</span>
          </div>

          <p className="mb-1 font-semibold text-navy">No campaigns yet</p>
          <p className="mb-5 max-w-xs text-sm text-muted">
            Create your first campaign to see it here.
          </p>

          <Link
            href="/dashboard/campaigns/new"
            className="rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark"
          >
            + New campaign
          </Link>
        </div>
      ) : (
        /* Campaign Grid */
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((c: Campaign) => (
            <Link
              href={`/dashboard/campaigns/${c.id}`}
              key={c.id}
              className="group block min-w-0 overflow-hidden rounded-2xl border border-border bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-md sm:p-5"
            >
              {/* Card Header */}
              <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {c.imageUrl ? (
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                      <Image
                        src={c.imageUrl}
                        alt={c.productName}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background text-lg">
                      📦
                    </div>
                  )}

                  <h3 className="min-w-0 break-words font-semibold text-navy transition group-hover:text-coral">
                    {c.productName}
                  </h3>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide sm:text-xs ${
                    statusStyles[c.status] || "bg-border text-muted"
                  }`}
                >
                  {c.status}
                </span>
              </div>

              {/* Description */}
              <p className="mb-5 line-clamp-2 min-h-10 break-words text-sm leading-relaxed text-muted">
                {c.description}
              </p>

              {/* Card Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-light">
                <span className="max-w-[60%] truncate">
                  {c.audience || "General audience"}
                </span>

                <span className="shrink-0">
                  {c.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
