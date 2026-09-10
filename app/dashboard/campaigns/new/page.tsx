import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createCampaign } from "../actions";
import { ImageUpload } from "@/components/dashboard/ImageUpload";

export default function NewCampaignPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard/campaigns"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to campaigns
      </Link>

      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        New campaign
      </h1>
      <p className="mb-6 text-sm text-muted">
        Tell us about your product. AI content generation is wired up in
        Phase 3 — for now this saves your campaign as a draft.
      </p>

      <form
        action={createCampaign}
        className="space-y-5 rounded-2xl border border-border bg-white p-6"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Product name
          </label>
          <input
            name="productName"
            required
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
            placeholder="e.g. Smart Fitness Watch"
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
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
            placeholder="Heart rate monitoring, GPS, AMOLED display, 7-day battery…"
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
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
              placeholder="4999"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Target audience
            </label>
            <input
              name="audience"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-navy focus:ring-1 focus:ring-navy"
              placeholder="College students"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Product image
          </label>
          <ImageUpload name="imageUrl" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Tone
          </label>
          <select
            name="tone"
            defaultValue="PROFESSIONAL"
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
          Save campaign
        </button>
      </form>
    </div>
  );
}
