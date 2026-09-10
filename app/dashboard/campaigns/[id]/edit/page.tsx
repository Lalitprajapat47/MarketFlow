import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { updateCampaign } from "../../actions";
import { ImageUpload } from "@/components/dashboard/ImageUpload";

export default async function EditCampaignPage({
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

  const updateCampaignWithId = updateCampaign.bind(null, campaign.id);

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/dashboard/campaigns/${campaign.id}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to campaign
      </Link>

      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Edit campaign
      </h1>
      <p className="mb-6 text-sm text-muted">
        Update the product details for {campaign.productName}.
      </p>

      <form
        action={updateCampaignWithId}
        className="space-y-5 rounded-2xl border border-border bg-white p-6"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Product name
          </label>
          <input
            name="productName"
            required
            defaultValue={campaign.productName}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Description
          </label>
          <textarea
            name="description"
            required
            rows={4}
            defaultValue={campaign.description}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Price (₹)
            </label>
            <input
              name="price"
              type="number"
              step="0.01"
              defaultValue={campaign.price ?? undefined}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Target audience
            </label>
            <input
              name="audience"
              defaultValue={campaign.audience ?? undefined}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Product image
          </label>
          <ImageUpload name="imageUrl" defaultValue={campaign.imageUrl} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Tone
          </label>
          <select
            name="tone"
            defaultValue={campaign.tone}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
          >
            <option value="PROFESSIONAL">Professional</option>
            <option value="CASUAL">Casual</option>
            <option value="ENERGETIC">Energetic</option>
            <option value="LUXURY">Luxury</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-coral py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Save changes
        </button>
      </form>
    </div>
  );
}
