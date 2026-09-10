"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const campaignSchema = z.object({
  productName: z.string().min(2, "Product name is required"),
  description: z.string().min(10, "Add a bit more detail about the product"),
  price: z.string().optional(),
  audience: z.string().optional(),
  tone: z.enum(["PROFESSIONAL", "CASUAL", "ENERGETIC", "LUXURY"]),
  imageUrl: z.string().optional(),
});

export async function createCampaign(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const parsed = campaignSchema.parse({
    productName: formData.get("productName"),
    description: formData.get("description"),
    price: formData.get("price") || undefined,
    audience: formData.get("audience") || undefined,
    tone: formData.get("tone"),
    imageUrl: formData.get("imageUrl") || undefined,
  });

  await prisma.campaign.create({
    data: {
      userId: session.sub,
      productName: parsed.productName,
      description: parsed.description,
      price: parsed.price ? parseFloat(parsed.price) : null,
      audience: parsed.audience,
      tone: parsed.tone,
      imageUrl: parsed.imageUrl || null,
      status: "DRAFT",
    },
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");
  redirect("/dashboard/campaigns");
}

export async function updateCampaign(campaignId: string, formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const parsed = campaignSchema.parse({
    productName: formData.get("productName"),
    description: formData.get("description"),
    price: formData.get("price") || undefined,
    audience: formData.get("audience") || undefined,
    tone: formData.get("tone"),
    imageUrl: formData.get("imageUrl") || undefined,
  });

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      productName: parsed.productName,
      description: parsed.description,
      price: parsed.price ? parseFloat(parsed.price) : null,
      audience: parsed.audience,
      tone: parsed.tone,
      imageUrl: parsed.imageUrl || null,
    },
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  redirect(`/dashboard/campaigns/${campaignId}`);
}

export async function deleteCampaign(campaignId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.userId !== session.sub) {
    throw new Error("Campaign not found");
  }

  await prisma.campaign.delete({ where: { id: campaignId } });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");
  redirect("/dashboard/campaigns");
}
