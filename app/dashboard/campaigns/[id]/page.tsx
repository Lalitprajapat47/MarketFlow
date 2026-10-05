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
    <div className="mx-auto max-w-3xl">
      <Link
        href="/dashboard/campaigns"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to campaigns
      </Link>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="font-serif text-2xl font-bold text-navy">
              {campaign.productName}
            </h1>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                statusStyles[campaign.status]
              }`}
            >
              {campaign.status}
            </span>
          </div>
          <p className="text-sm text-muted">
            Created {campaign.createdAt.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <Link
            href={`/dashboard/campaigns/${campaign.id}/edit`}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-navy hover:bg-background"
          >
            <Pencil size={14} />
            Edit
          </Link>
          <DeleteCampaignButton campaignId={campaign.id} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
        {campaign.imageUrl && (
          <div className="relative h-40 w-40 flex-shrink-0 overflow-hidden rounded-2xl border border-border">
            <Image
              src={campaign.imageUrl}
              alt={campaign.productName}
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="mb-3 text-sm font-semibold text-navy">
            Product details
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Description</dt>
              <dd className="text-right text-foreground">
                {campaign.description}
              </dd>
            </div>
            {campaign.price != null && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Price</dt>
                <dd className="text-foreground">₹{campaign.price}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Audience</dt>
              <dd className="text-foreground">
                {campaign.audience || "General audience"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Tone</dt>
              <dd className="capitalize text-foreground">
                {campaign.tone.toLowerCase()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-navy">
            Generated content
          </h2>
          <div className="flex items-center gap-2">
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
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <p className="mb-1 text-sm font-medium text-navy">
              No content generated yet
            </p>
            <p className="max-w-sm text-sm text-muted">
              Click &quot;Generate content&quot; to have AI write a blog post
              and social captions from the product details above.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {content.generatedImageUrl && (
              <div className="rounded-xl border border-border p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy">
                  Marketing Banner
                </p>
                <div className="relative h-64 w-64 overflow-hidden rounded-lg border border-border">
                  <Image
                    src={content.generatedImageUrl}
                    alt={`${campaign.productName} marketing banner`}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            <div className="rounded-xl border border-border p-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal">
                SEO Blog
              </p>
              <h3 className="mb-1 font-serif font-bold text-navy">
                {content.seoTitle}
              </h3>
              {content.metaDescription && (
                <p className="mb-3 text-xs italic text-muted-light">
                  {content.metaDescription}
                </p>
              )}
              <div className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-background p-3 text-sm text-foreground">
                {content.blogMarkdown}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-coral">
                  X Post
                </p>
                <p className="whitespace-pre-wrap text-sm text-foreground">
                  {content.xPost}
                </p>
              </div>
              <div className="rounded-xl border border-border p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-coral">
                  LinkedIn
                </p>
                <p className="whitespace-pre-wrap text-sm text-foreground">
                  {content.linkedinPost}
                </p>
              </div>
              <div className="rounded-xl border border-border p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-coral">
                  Instagram
                </p>
                <p className="whitespace-pre-wrap text-sm text-foreground">
                  {content.instagramCaption}
                </p>
              </div>
            </div>

            {content.hashtags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Hash size={14} className="text-muted-light" />
                {content.hashtags.map((tag: string) => (
                  <span
                    key={tag}
                    className="rounded-full bg-teal-soft px-2.5 py-1 text-xs font-medium text-teal"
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