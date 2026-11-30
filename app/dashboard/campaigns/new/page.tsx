
import Link from "next/link";
import { ArrowLeft, Package, ImageIcon, Sparkles } from "lucide-react";
import { createCampaign } from "../actions";
import { ImageUpload } from "@/components/dashboard/ImageUpload";

const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-white px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-navy focus:ring-2 focus:ring-navy/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-navy";

export default function NewCampaignPage() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-2xl">
      {/* Back Navigation */}
      <Link
        href="/dashboard/campaigns"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to campaigns
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-coral-soft text-coral">
          <Package size={21} />
        </div>

        <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
          New campaign
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Add your product details and let AI create marketing content
          tailored to your audience.
        </p>
      </div>

      {/* Campaign Form */}
      <form
        action={createCampaign}
        className="space-y-6 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6"
      >
        {/* Product Information */}
        <div>
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <Package size={17} className="text-coral" />
            <h2 className="text-sm font-semibold text-navy">
              Product information
            </h2>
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
                className={inputClass}
                placeholder="e.g. Smart Fitness Watch"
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
                rows={5}
                maxLength={3000}
                className={`${inputClass} resize-y`}
                placeholder="Describe your product, its features, benefits and what makes it special..."
              />

              <p className="mt-1.5 text-xs text-muted-light">
                Include accurate product details for better AI-generated content.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className={labelClass}>
                  Price (₹)
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  placeholder="4999"
                />
              </div>

              <div>
                <label htmlFor="audience" className={labelClass}>
                  Target audience
                </label>

                <input
                  id="audience"
                  name="audience"
                  maxLength={200}
                  className={inputClass}
                  placeholder="College students"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Product Image */}
        <div>
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <ImageIcon size={17} className="text-coral" />
            <h2 className="text-sm font-semibold text-navy">
              Product image
            </h2>
          </div>

          <ImageUpload name="imageUrl" />
        </div>

        {/* Content Preferences */}
        <div>
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <Sparkles size={17} className="text-coral" />
            <h2 className="text-sm font-semibold text-navy">
              Content preferences
            </h2>
          </div>

          <div>
            <label htmlFor="tone" className={labelClass}>
              Marketing tone
            </label>

            <select
              id="tone"
              name="tone"
              defaultValue="PROFESSIONAL"
              className={inputClass}
            >
              <option value="PROFESSIONAL">Professional</option>
              <option value="CASUAL">Casual</option>
              <option value="ENERGETIC">Energetic</option>
              <option value="LUXURY">Luxury</option>
            </select>

            <p className="mt-1.5 text-xs text-muted-light">
              Choose the tone AI should use when creating your campaign content.
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="border-t border-border pt-5">
          <button
            type="submit"
            className="w-full rounded-xl bg-coral px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.99]"
          >
            Create campaign
          </button>

          <p className="mt-3 text-center text-xs text-muted-light">
            Your campaign will be saved and ready for content generation.
          </p>
        </div>
      </form>
    </div>
  );
}
