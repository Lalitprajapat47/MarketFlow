import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Package,
  ImageIcon,
  Sparkles,
  IndianRupee,
  Users,
  CheckCircle2,
  Save,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { updateCampaign } from "../../actions";
import { ImageUpload } from "@/components/dashboard/ImageUpload";

const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-navy";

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
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Top Back Pill */}
      <div>
        <Link
          href={`/dashboard/campaigns/${campaign.id}`}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
        >
          <ArrowLeft size={14} />
          Back to campaign
        </Link>
      </div>

      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              Edit Campaign
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-semibold text-coral">
              <Pencil size={12} />
              Product Brief
            </span>
          </div>
          <p className="break-words text-sm text-muted">
            Update details for{" "}
            <span className="font-semibold text-navy">
              {campaign.productName}
            </span>{" "}
            — you can regenerate AI assets anytime after saving.
          </p>
        </div>
      </div>

      {/* 2-Column Bento Form (Matching NewCampaignPage) */}
      <form
        action={updateCampaignWithId}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left Column: Core Product Details */}
        <div className="bento-card flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                  <Package size={17} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy">
                    Product Information
                  </h2>
                  <p className="text-xs text-muted">
                    Core details used to generate your campaign copy
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-muted">
                Required
              </span>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="productName" className={labelClass}>
                  Product name <span className="text-coral">*</span>
                </label>
                <input
                  id="productName"
                  name="productName"
                  required
                  maxLength={120}
                  defaultValue={campaign.productName}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Product description <span className="text-coral">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={6}
                  maxLength={3000}
                  defaultValue={campaign.description}
                  className={`${inputClass} resize-y leading-relaxed`}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 pt-1 sm:grid-cols-2">
                <div>
                  <label htmlFor="price" className={labelClass}>
                    <span className="inline-flex items-center gap-1">
                      <IndianRupee size={12} className="text-coral" />
                      Price (INR)
                    </span>
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={campaign.price ?? undefined}
                    className={inputClass}
                    placeholder="4999"
                  />
                </div>

                <div>
                  <label htmlFor="audience" className={labelClass}>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} className="text-coral" />
                      Target audience
                    </span>
                  </label>
                  <input
                    id="audience"
                    name="audience"
                    maxLength={200}
                    defaultValue={campaign.audience ?? undefined}
                    className={inputClass}
                    placeholder="e.g. College students, creators"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Media + Tone + Obsidian Save Card */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Product Image Card */}
          <div className="bento-card p-6">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral-soft text-coral">
                  <ImageIcon size={16} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-navy">Product Media</h2>
                  <p className="text-[11px] text-muted">
                    Used for AI background removal &amp; banner
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[10px] font-semibold text-muted">
                Optional
              </span>
            </div>

            <ImageUpload name="imageUrl" defaultValue={campaign.imageUrl} />
          </div>

          {/* Tone Selector Card */}
          <div className="bento-card p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-soft text-teal">
                <Sparkles size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy">Brand Voice</h2>
                <p className="text-[11px] text-muted">
                  Set the writing personality for all posts
                </p>
              </div>
            </div>

            <label htmlFor="tone" className={labelClass}>
              Marketing tone
            </label>
            <select
              id="tone"
              name="tone"
              defaultValue={campaign.tone}
              className={inputClass}
            >
              <option value="PROFESSIONAL">
                Professional &amp; Authoritative
              </option>
              <option value="CASUAL">Casual &amp; Conversational</option>
              <option value="ENERGETIC">Energetic &amp; High-Impact</option>
              <option value="LUXURY">Luxury &amp; Editorial</option>
            </select>
          </div>

          {/* Dark Obsidian Save Card */}
          <div className="rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)]">
            <p className="text-xs font-semibold uppercase tracking-wider text-coral">
              Update Brief
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              Save Campaign Changes
            </h3>

            <div className="mt-4 space-y-2 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0 text-coral" />
                <span>Existing generated content stays safe</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0 text-coral" />
                <span>Regenerate anytime with updated details</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="submit"
                className="bg-flame-mesh inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.35)] transition hover:opacity-95 active:scale-[0.99]"
              >
                <Save size={15} />
                Save Changes
              </button>
              <Link
                href={`/dashboard/campaigns/${campaign.id}`}
                className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}