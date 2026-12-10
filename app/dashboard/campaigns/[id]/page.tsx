import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import {
  CampaignDetailClient,
  type SerializedCampaign,
  type SerializedCampaignContent,
} from "@/components/dashboard/CampaignDetailClient";

export const dynamic = "force-dynamic";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  const campaign = await prisma.campaign.findUnique({ where: { id } });

  if (!campaign || !session || campaign.userId !== session.sub) {
    notFound();
  }

  const content = await prisma.campaignContent.findUnique({
    where: { campaignId: id },
  });

  const serializedCampaign: SerializedCampaign = {
    id: campaign.id,
    productName: campaign.productName,
    description: campaign.description,
    price: campaign.price,
    audience: campaign.audience,
    tone: campaign.tone,
    imageUrl: campaign.imageUrl,
    status: campaign.status,
    createdAtLabel: campaign.createdAt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }),
    updatedAt: campaign.updatedAt.toISOString(),
  };

  const serializedContent: SerializedCampaignContent | null = content
    ? {
        id: content.id,
        campaignId: content.campaignId,
        seoTitle: content.seoTitle,
        metaDescription: content.metaDescription,
        blogMarkdown: content.blogMarkdown,
        xPost: content.xPost,
        linkedinPost: content.linkedinPost,
        instagramCaption: content.instagramCaption,
        hashtags: content.hashtags,
        generatedImageUrl: content.generatedImageUrl,
        updatedAt: content.updatedAt.toISOString(),
      }
    : null;

  return (
    <CampaignDetailClient
      initialCampaign={serializedCampaign}
      initialContent={serializedContent}
    />
  );
}