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
  });

  await prisma.campaign.create({
    data: {
      userId: session.sub,
      productName: parsed.productName,
      description: parsed.description,
      price: parsed.price ? parseFloat(parsed.price) : null,
      audience: parsed.audience,
      tone: parsed.tone,
      status: "DRAFT",
    },
  });

  revalidatePath("/dashboard/campaigns");
  revalidatePath("/dashboard");
  redirect("/dashboard/campaigns");
}
