import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Hash,
  Sparkles,
  FileText,
  ImageIcon,
  Users,
  IndianRupee,
  Volume2,
  Calendar,
  Share2,
  Download,
  CalendarClock,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DeleteCampaignButton } from "@/components/dashboard/DeleteCampaignButton";
import { GenerateContentButton } from "@/components/dashboard/GenerateContentButton";
import { RegenerateImageButton } from "@/components/dashboard/RegenerateImageButton";
import { CopyButton } from "@/components/dashboard/CopyButton";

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

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  const campaign = await prisma.campaign.findUnique({ where: { id } });

  if (!campaign || campaign.userId !== session!.sub) {
    notFound();
  }

  const content = await prisma.campaignContent.findUnique({
    where: { campaignId: id },
  });

  const st = statusConfig[campaign.status] || {
    badge: "bg-surface-subtle text-muted border border-border",
    dot: "bg-muted-light",
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/campaigns"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
        >
          <ArrowLeft size={14} />
          Back to campaigns
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {content && (
            <Link
              href="/dashboard/scheduler"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-coral"
            >
              <CalendarClock size={13} />
              Schedule Posts
            </Link>
          )}

          <Link
            href={`/dashboard/campaigns/${campaign.id}/edit`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
          >
            <Pencil size={13} />
            Edit details
          </Link>

          <DeleteCampaignButton campaignId={campaign.id} />
        </div>
      </div>

      {/* Hero Product Overview Bento Card */}
      <div className="bento-card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {campaign.imageUrl && (
            <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-subtle md:h-44 md:w-44">
              <Image
                src={campaign.imageUrl}
                alt={campaign.productName}
                fill
                sizes="(max-width: 768px) 100vw, 176px"
                className="object-cover"
              />
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <h1 className="break-words font-serif text-3xl font-bold tracking-tight text-navy">
                  {campaign.productName}
                </h1>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider ${st.badge}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${st.dot} ${
                      st.pulse ? "animate-pulse" : ""
                    }`}
                  />
                  {campaign.status}
                </span>
              </div>

              <p className="mb-5 break-words text-sm leading-relaxed text-muted">
                {campaign.description}
              </p>
            </div>

            {/* Metadata Pills */}
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
              {campaign.price != null && (
                <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                  <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                    <IndianRupee size={11} className="text-coral" />
                    Price
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-navy">
                    ₹{campaign.price}
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Users size={11} className="text-coral" />
                  Audience
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-navy">
                  {campaign.audience || "General audience"}
                </p>
              </div>

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Volume2 size={11} className="text-coral" />
                  Tone
                </p>
                <p className="mt-0.5 capitalize text-sm font-bold text-navy">
                  {campaign.tone.toLowerCase()}
                </p>
              </div>

              <div className="rounded-xl bg-surface-subtle px-3.5 py-2.5">
                <p className="flex items-center gap-1 text-[11px] font-medium text-muted">
                  <Calendar size={11} className="text-coral" />
                  Created
                </p>
                <p className="mt-0.5 text-sm font-bold text-navy">
                  {campaign.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Content Studio Header */}
      <div className="bento-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral-soft text-coral">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy">AI Content Studio</h2>
            <p className="text-xs text-muted">
              Generated banner, SEO blog article, and platform-ready social copy
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {content && <RegenerateImageButton campaignId={campaign.id} />}
          <GenerateContentButton
            campaignId={campaign.id}
            hasContent={!!content}
            initialStatus={campaign.status}
          />
        </div>
      </div>

      {/* Generated Content Area */}
      {!content ? (
        <div className="bento-card flex flex-col items-center justify-center border-dashed px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <Sparkles size={24} />
          </div>
          <p className="font-serif text-lg font-bold text-navy">
            No content generated yet
          </p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
            Click &quot;Generate content&quot; above to have MarketFlow AI build
            your SEO blog, social media posts, and marketing banner from these
            product details.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Row 1: Marketing Banner (Obsidian Showcase) + SEO Blog */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {content.generatedImageUrl && (
              <div className="flex flex-col justify-between rounded-[24px] bg-navy-dark p-5 text-white shadow-[0_12px_32px_rgba(14,15,18,0.16)] lg:col-span-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={15} className="text-coral" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                      Marketing Banner
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
                      1:1 Studio
                    </span>
                    <a
                      href={content.generatedImageUrl}
                      download={`${campaign.productName.toLowerCase().replace(/\s+/g, "-")}-banner.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-coral"
                    >
                      <Download size={11} />
                      Save
                    </a>
                  </div>
                </div>

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                  <Image
                    src={content.generatedImageUrl}
                    alt={`${campaign.productName} marketing banner`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            {/* SEO Blog Card */}
            <div
              className={`bento-card flex flex-col p-6 ${
                content.generatedImageUrl ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-soft text-teal">
                    <FileText size={14} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal">
                    SEO Blog Article
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    Markdown
                  </span>
                  <CopyButton
                    text={`# ${content.seoTitle}\n\n${content.blogMarkdown}`}
                    label="Copy blog"
                  />
                </div>
              </div>

              <h3 className="break-words font-serif text-xl font-bold leading-snug text-navy">
                {content.seoTitle}
              </h3>

              {content.metaDescription && (
                <p className="mt-2 break-words border-l-2 border-coral/50 pl-3 text-xs italic leading-relaxed text-muted">
                  {content.metaDescription}
                </p>
              )}

              <div className="mt-4 max-h-80 flex-1 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-border bg-surface-subtle p-4 text-sm leading-relaxed text-foreground">
                {content.blogMarkdown}
              </div>
            </div>
          </div>

          {/* Row 2: Social Media Posts Bento Grid */}
          <div>
            <div className="mb-3 flex items-center gap-2 px-1">
              <Share2 size={15} className="text-coral" />
              <h3 className="text-sm font-bold text-navy">
                Platform-Ready Social Copy
              </h3>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-3">
              {/* X Post */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy-dark text-[11px] font-bold text-white">
                      𝕏
                    </span>
                    X (Twitter)
                  </span>
                  <CopyButton text={content.xPost} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.xPost}
                </p>
              </div>

              {/* LinkedIn Post */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0A66C2] text-[11px] font-bold text-white">
                      in
                    </span>
                    LinkedIn
                  </span>
                  <CopyButton text={content.linkedinPost} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.linkedinPost}
                </p>
              </div>

              {/* Instagram Caption */}
              <div className="bento-card flex min-w-0 flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-navy">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-coral text-[11px] font-bold text-white">
                      IG
                    </span>
                    Instagram
                  </span>
                  <CopyButton text={content.instagramCaption} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.instagramCaption}
                </p>
              </div>
            </div>
          </div>

          {/* Row 3: Hashtags Strip */}
          {content.hashtags.length > 0 && (
            <div className="bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-navy">
                  <Hash size={14} className="text-coral" />
                  Suggested Tags
                </span>
                {content.hashtags.map((tag: string) => (
                  <span
                    key={tag}
                    className="break-all rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-semibold text-navy transition hover:border-coral/40 hover:bg-coral-soft hover:text-coral"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <CopyButton
                text={content.hashtags.map((t: string) => `#${t}`).join(" ")}
                label="Copy all"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}