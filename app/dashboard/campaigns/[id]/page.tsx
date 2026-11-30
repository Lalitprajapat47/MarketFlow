
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, Hash } from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { DeleteCampaignButton } from "@/components/dashboard/DeleteCampaignButton";
import { GenerateContentButton } from "@/components/dashboard/GenerateContentButton";
import { RegenerateImageButton } from "@/components/dashboard/RegenerateImageButton";

const statusStyles: Record<string, string> = {
  DRAFT: "bg-border text-muted",
  QUEUED: "bg-coral-soft text-coral",
  GENERATING: "bg-coral-soft text-coral",
  READY: "bg-teal-soft text-teal",
  FAILED: "bg-coral-soft text-coral",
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

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl">
      {/* Back Navigation */}
      <Link
        href="/dashboard/campaigns"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to campaigns
      </Link>

      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="break-words font-serif text-2xl font-bold text-navy sm:text-3xl">
              {campaign.productName}
            </h1>

            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                statusStyles[campaign.status] || "bg-border text-muted"
              }`}
            >
              {campaign.status}
            </span>
          </div>

          <p className="text-sm text-muted">
            Created{" "}
            {campaign.createdAt.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <Link
            href={`/dashboard/campaigns/${campaign.id}/edit`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-background sm:flex-none"
          >
            <Pencil size={14} />
            Edit
          </Link>

          <DeleteCampaignButton campaignId={campaign.id} />
        </div>
      </div>

      {/* Product Details */}
      <div className="grid min-w-0 gap-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-5">
        {campaign.imageUrl && (
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-white sm:h-40 sm:w-40">
            <Image
              src={campaign.imageUrl}
              alt={campaign.productName}
              fill
              sizes="(max-width: 640px) 100vw, 160px"
              className="object-cover"
            />
          </div>
        )}

        <div className="min-w-0 rounded-2xl border border-border bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-sm font-semibold text-navy">
            Product details
          </h2>

          <dl className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-4">
              <dt className="text-muted">Description</dt>
              <dd className="break-words text-foreground sm:text-right">
                {campaign.description}
              </dd>
            </div>

            {campaign.price != null && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Price</dt>
                <dd className="text-right text-foreground">
                  ₹{campaign.price}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Audience</dt>
              <dd className="text-right text-foreground">
                {campaign.audience || "General audience"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">Tone</dt>
              <dd className="capitalize text-foreground">
                {campaign.tone.toLowerCase()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Generated Content */}
      <div className="mt-6 min-w-0 rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-navy">
            Generated content
          </h2>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            {content && (
              <RegenerateImageButton campaignId={campaign.id} />
            )}

            <GenerateContentButton
              campaignId={campaign.id}
              hasContent={!!content}
              initialStatus={campaign.status}
            />
          </div>
        </div>

        {!content ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-12 text-center">
            <p className="mb-1 text-sm font-medium text-navy">
              No content generated yet
            </p>

            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Click &quot;Generate content&quot; to have AI write a blog post
              and social captions from the product details above.
            </p>
          </div>
        ) : (
          <div className="min-w-0 space-y-5">
            {/* Marketing Banner */}
            {content.generatedImageUrl && (
              <div className="min-w-0 rounded-xl border border-border p-3 sm:p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-navy">
                  Marketing Banner
                </p>

                <div className="relative aspect-square w-full max-w-sm overflow-hidden rounded-lg border border-border bg-background">
                  <Image
                    src={content.generatedImageUrl}
                    alt={`${campaign.productName} marketing banner`}
                    fill
                    sizes="(max-width: 640px) 100vw, 384px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            {/* SEO Blog */}
            <div className="min-w-0 rounded-xl border border-border p-3 sm:p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal">
                SEO Blog
              </p>

              <h3 className="mb-2 break-words font-serif text-lg font-bold text-navy">
                {content.seoTitle}
              </h3>

              {content.metaDescription && (
                <p className="mb-3 break-words text-xs italic leading-relaxed text-muted-light">
                  {content.metaDescription}
                </p>
              )}

              <div className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-background p-3 text-sm leading-relaxed text-foreground sm:p-4">
                {content.blogMarkdown}
              </div>
            </div>

            {/* Social Media Posts */}
            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-coral">
                  X Post
                </p>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.xPost}
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-border p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-coral">
                  LinkedIn
                </p>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.linkedinPost}
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-border p-4 md:col-span-2">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-coral">
                  Instagram
                </p>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {content.instagramCaption}
                </p>
              </div>
            </div>

            {/* Hashtags */}
            {content.hashtags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Hash size={14} className="shrink-0 text-muted-light" />

                {content.hashtags.map((tag: string) => (
                  <span
                    key={tag}
                    className="break-all rounded-full bg-teal-soft px-2.5 py-1 text-xs font-medium text-teal"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
