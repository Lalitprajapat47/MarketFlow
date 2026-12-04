import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Sparkles,
  ArrowUpRight,
  Users,
  Calendar,
  Package,
  IndianRupee,
  Volume2,
} from "lucide-react";
import type { Campaign } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const statusConfig: Record<
  string,
  { badge: string; dot: string; pulse?: boolean }
> = {
  DRAFT: {
    badge: "bg-surface-subtle text-muted border border-border",
    dot: "bg-muted-light",
  },
  QUEUED: {
    badge: "bg-coral-soft text-coral",
    dot: "bg-coral",
    pulse: true,
  },
  GENERATING: {
    badge: "bg-coral-soft text-coral",
    dot: "bg-coral",
    pulse: true,
  },
  READY: {
    badge: "bg-teal-soft text-teal",
    dot: "bg-teal",
  },
  FAILED: {
    badge: "bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
};

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeFilter = (status || "ALL").toUpperCase();
  const session = await getSession();

  const campaigns = await prisma.campaign.findMany({
    where: { userId: session!.sub },
    orderBy: { createdAt: "desc" },
  });

  const readyCount = campaigns.filter((c) => c.status === "READY").length;
  const activeCount = campaigns.filter(
    (c) => c.status === "GENERATING" || c.status === "QUEUED"
  ).length;
  const draftCount = campaigns.filter((c) => c.status === "DRAFT").length;

  const filteredCampaigns = campaigns.filter((c) => {
    if (activeFilter === "READY") return c.status === "READY";
    if (activeFilter === "ACTIVE") {
      return c.status === "GENERATING" || c.status === "QUEUED";
    }
    if (activeFilter === "DRAFT") return c.status === "DRAFT";
    return true;
  });

  const filterTabs = [
    { key: "ALL", label: "All", count: campaigns.length, dot: "bg-navy" },
    { key: "READY", label: "Ready", count: readyCount, dot: "bg-teal" },
    { key: "ACTIVE", label: "In Progress", count: activeCount, dot: "bg-coral" },
    { key: "DRAFT", label: "Drafts", count: draftCount, dot: "bg-muted-light" },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Campaigns
            </h1>
            <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-muted">
              {campaigns.length} total
            </span>
          </div>
          <p className="text-sm text-muted">
            Every product you&apos;ve queued for AI content generation and
            publishing.
          </p>
        </div>

        <Link
          href="/dashboard/campaigns/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral sm:w-auto sm:shrink-0"
        >
          <Plus size={16} />
          New Campaign
        </Link>
      </div>

      {/* Interactive Status Filter Pills */}
      {campaigns.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const isSelected = activeFilter === tab.key;
            const href =
              tab.key === "ALL"
                ? "/dashboard/campaigns"
                : `/dashboard/campaigns?status=${tab.key}`;

            return (
              <Link
                key={tab.key}
                href={href}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? "border-navy-dark bg-navy-dark text-white shadow-xs"
                    : "border-border bg-white text-navy hover:border-navy/30 hover:bg-surface-subtle"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? "bg-coral" : tab.dot
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isSelected
                      ? "bg-white/15 text-white"
                      : "bg-surface-subtle text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Empty States */}
      {campaigns.length === 0 ? (
        <div className="bento-card flex flex-col items-center justify-center border-dashed px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <Sparkles size={24} />
          </div>

          <p className="font-serif text-lg font-bold text-navy">
            No campaigns yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Add your first product to generate an SEO blog, social posts, and a
            custom marketing banner automatically.
          </p>

          <Link
            href="/dashboard/campaigns/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-dark px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-coral"
          >
            <Plus size={16} />
            Create First Campaign
          </Link>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="bento-card flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
          <p className="font-serif text-base font-bold text-navy">
            No campaigns in this filter
          </p>
          <p className="mt-1 text-xs text-muted">
            Switch back to all campaigns or launch a new product brief.
          </p>
          <Link
            href="/dashboard/campaigns"
            className="mt-4 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:bg-surface-subtle"
          >
            Show all campaigns
          </Link>
        </div>
      ) : (
        /* Campaign Bento Grid */
        <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCampaigns.map((c: Campaign) => {
            const st = statusConfig[c.status] || {
              badge: "bg-surface-subtle text-muted border border-border",
              dot: "bg-muted-light",
            };

            return (
              <Link
                href={`/dashboard/campaigns/${c.id}`}
                key={c.id}
                className="bento-card group flex min-w-0 flex-col justify-between overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:border-navy/25 hover:shadow-[0_12px_30px_rgba(14,15,18,0.06)]"
              >
                <div>
                  {/* Card Top: Thumbnail + Title + Status */}
                  <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {c.imageUrl ? (
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-subtle">
                          <Image
                            src={c.imageUrl}
                            alt={c.productName}
                            fill
                            sizes="48px"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-subtle text-navy transition group-hover:bg-coral-soft group-hover:text-coral">
                          <Package size={20} />
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-navy transition group-hover:text-coral">
                          {c.productName}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                          <Users
                            size={12}
                            className="shrink-0 text-muted-light"
                          />
                          <span className="truncate">
                            {c.audience || "General audience"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider ${st.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${st.dot} ${
                          st.pulse ? "animate-pulse" : ""
                        }`}
                      />
                      {c.status}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mb-4 line-clamp-2 min-h-[2.5rem] break-words text-sm leading-relaxed text-muted">
                    {c.description}
                  </p>

                  {/* Quick Metadata Chips */}
                  <div className="mb-5 flex flex-wrap items-center gap-1.5">
                    {c.price != null && (
                      <span className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                        <IndianRupee size={10} className="text-coral" />
                        {c.price}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium capitalize text-muted">
                      <Volume2 size={10} className="text-muted-light" />
                      {c.tone.toLowerCase()}
                    </span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3.5 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Calendar size={13} className="text-muted-light" />
                    {c.createdAt.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>

                  <span className="inline-flex items-center gap-1 font-semibold text-navy transition group-hover:text-coral">
                    Open studio
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}