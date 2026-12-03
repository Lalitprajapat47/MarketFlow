import Link from "next/link";
import {
  ArrowLeft,
  Package,
  ImageIcon,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  IndianRupee,
  Users,
} from "lucide-react";
import { createCampaign } from "../actions";
import { ImageUpload } from "@/components/dashboard/ImageUpload";

const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light focus:border-coral focus:bg-white focus:ring-4 focus:ring-coral/10";

const labelClass = "mb-2 block text-xs font-bold uppercase tracking-wider text-navy";

export default function NewCampaignPage() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 pb-10">
      {/* Top Back Pill */}
      <div>
        <Link
          href="/dashboard/campaigns"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
        >
          <ArrowLeft size={14} />
          Back to campaigns
        </Link>
      </div>

      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-navy">
              New Campaign
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-semibold text-coral">
              <Sparkles size={13} />
              AI Studio
            </span>
          </div>
          <p className="text-sm text-muted">
            Add your product details once — MarketFlow AI will craft your SEO
            blog, social posts, and studio banner.
          </p>
        </div>
      </div>

      {/* 2-Column Bento Form */}
      <form
        action={createCampaign}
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
                    Core details used to train your campaign copy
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
                  className={inputClass}
                  placeholder="e.g. Smart Fitness Watch Pro"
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
                  className={`${inputClass} resize-y leading-relaxed`}
                  placeholder="Describe key features, benefits, build quality, and what makes this product stand out..."
                />
                <p className="mt-1.5 text-xs text-muted">
                  Tip: Specific features &amp; benefits produce sharper SEO
                  blogs and ad hooks.
                </p>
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
                    className={inputClass}
                    placeholder="e.g. College students, creators"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Media + Tone + Obsidian Launch Card */}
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

            <ImageUpload name="imageUrl" />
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
              defaultValue="PROFESSIONAL"
              className={inputClass}
            >
              <option value="PROFESSIONAL">Professional &amp; Authoritative</option>
              <option value="CASUAL">Casual &amp; Conversational</option>
              <option value="ENERGETIC">Energetic &amp; High-Impact</option>
              <option value="LUXURY">Luxury &amp; Editorial</option>
            </select>
          </div>

          {/* Dark Obsidian Launch Card */}
          <div className="rounded-[24px] bg-navy-dark p-6 text-white shadow-[0_14px_34px_rgba(14,15,18,0.16)]">
            <p className="text-xs font-semibold uppercase tracking-wider text-coral">
              Ready to build
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              Save &amp; Prepare Studio
            </h3>

            <div className="mt-4 space-y-2 text-xs text-white/70">
              {[
                "SEO-optimized long-form blog post",
                "Tailored X, LinkedIn & Instagram copy",
                "1:1 studio marketing banner",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-coral" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="bg-flame-mesh mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.35)] transition hover:opacity-95 active:scale-[0.99]"
            >
              Create Campaign
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}