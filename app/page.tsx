import Link from "next/link";
import {
  FileText,
  Share2,
  CalendarClock,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Zap,
  Globe,
  Check,
} from "lucide-react";
import MarketFlowLogo from "@/components/MarketFlowLogo";
import { getSession } from "@/lib/session";

const steps = [
  {
    step: "01",
    icon: FileText,
    title: "Describe your product",
    text: "Drop in your product name, price, description, and target audience — that's all the AI needs.",
    tag: "30 sec input",
  },
  {
    step: "02",
    icon: Share2,
    title: "AI builds the campaign",
    text: "Generates an SEO-ready blog post, platform-tailored social copy, and a studio marketing banner together.",
    tag: "Multimodal AI",
  },
  {
    step: "03",
    icon: CalendarClock,
    title: "Schedule & auto-publish",
    text: "Pick your time and connected channels — MarketFlow AI queues and publishes everything automatically.",
    tag: "Zero manual work",
  },
];

const channels = ["Instagram", "LinkedIn", "X (Twitter)", "WordPress"];

const plans = [
  {
    name: "Starter",
    price: "₹0",
    period: "/ forever",
    description:
      "Ideal for testing product briefs and generating sample multi-channel assets.",
    highlighted: false,
    ctaLabel: "Start Free",
    ctaHref: "/register",
    features: [
      "Up to 5 campaigns / month",
      "SEO blog + social copy drafts",
      "1:1 studio banner previews",
      "Manual publish export",
    ],
  },
  {
    name: "Pro Studio",
    price: "₹999",
    period: "/ month",
    description:
      "Built for founders and creators shipping consistent launches every week.",
    highlighted: true,
    ctaLabel: "Launch Pro Studio",
    ctaHref: "/register",
    features: [
      "Unlimited product campaigns",
      "Background queue scheduler",
      "Direct OAuth for WordPress, LinkedIn, IG & X",
      "Priority multimodal generation",
    ],
  },
  {
    name: "Team",
    price: "₹2,499",
    period: "/ month",
    description:
      "Shared workspace for lean marketing teams managing multiple product lines.",
    highlighted: false,
    ctaLabel: "Get Team Access",
    ctaHref: "/register",
    features: [
      "Multiple product workspaces",
      "Team campaign calendar & queues",
      "Custom brand tone presets",
      "Dedicated queue logs & status",
    ],
  },
];

export default async function Home() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating Pill Navbar */}
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full border border-border bg-white/85 px-4 shadow-[0_4px_20px_rgba(14,15,18,0.04)] backdrop-blur-md sm:px-6">
          <Link href="/" className="flex items-center">
            <MarketFlowLogo size={36} showWordmark darkText />
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-muted md:flex">
            <a href="#workflow" className="transition hover:text-navy">
              How it works
            </a>
            <a href="#preview" className="transition hover:text-navy">
              Studio Preview
            </a>
            <a href="#channels" className="transition hover:text-navy">
              Integrations
            </a>
            <a href="#pricing" className="transition hover:text-navy">
              Pricing
            </a>
            <Link href="/about" className="transition hover:text-navy">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-white transition hover:bg-coral"
              >
                Open Dashboard
                <ArrowUpRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-muted transition hover:bg-surface-subtle hover:text-navy"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-white transition hover:bg-coral"
                >
                  Get started
                  <ArrowUpRight size={14} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        {/* Hero Section */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-2xs">
            <span className="flex h-2 w-2 rounded-full bg-coral" />
            Autonomous Marketing Studio · v2.0
          </div>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-navy sm:text-6xl">
            One product input.
            <br />
            <span className="text-coral">A complete campaign.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            MarketFlow AI turns your product details into an SEO blog, social
            posts, and a custom marketing banner — then schedules and publishes
            them across your channels automatically.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-navy-dark px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(14,15,18,0.16)] transition hover:-translate-y-0.5 hover:bg-coral"
                >
                  Go to Dashboard
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/dashboard/campaigns/new"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-7 py-3.5 text-sm font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
                >
                  + New Campaign
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-navy-dark px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(14,15,18,0.16)] transition hover:-translate-y-0.5 hover:bg-coral"
                >
                  Create your first campaign
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-7 py-3.5 text-sm font-semibold text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
                >
                  Sign in to Studio
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Bento Studio Preview Mockup */}
        <section id="preview" className="mt-16">
          <div className="rounded-[28px] border border-border bg-white/70 p-3 shadow-[0_20px_60px_rgba(14,15,18,0.06)] backdrop-blur-sm sm:p-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="bg-flame-mesh flex flex-col justify-between rounded-[22px] p-6 text-white lg:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
                    Live AI Engine
                  </span>
                  <Zap size={18} className="text-white/90" />
                </div>
                <div className="mt-10">
                  <p className="text-xs font-medium text-white/80">
                    Generated in one click
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-bold leading-tight">
                    Blog + Socials + Studio Banner
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-white/80">
                    Background removal, composite banners, and platform-specific
                    copy orchestrated automatically.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="bento-card flex flex-col justify-between p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                      <Layers size={17} />
                    </div>
                    <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-semibold text-teal">
                      Ready
                    </span>
                  </div>
                  <div className="mt-6">
                    <p className="text-sm font-bold text-navy">
                      Multi-Format Assets
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Long-form SEO articles, LinkedIn threads, X posts, and
                      Instagram captions synced to one product.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-[24px] bg-navy-dark p-5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/70">
                      Auto-Publisher
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Queue Active
                    </span>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    {[
                      "SEO Blog → WordPress",
                      "Launch Post → LinkedIn",
                      "Banner Story → Instagram",
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3 py-2 text-xs"
                      >
                        <span className="text-white/90">{item}</span>
                        <CheckCircle2 size={14} className="text-coral" />
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  id="channels"
                  className="bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:col-span-2"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                    <Globe size={15} className="text-coral" />
                    Direct OAuth Publishing
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {channels.map((ch) => (
                      <span
                        key={ch}
                        className="rounded-full border border-border bg-surface-subtle px-3 py-1 text-[11px] font-semibold text-muted"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow Section */}
        <section id="workflow" className="mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-coral">
                Workflow
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy">
                From product idea to live posts
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted">
              No switching between five tools. Everything runs on a single
              automated pipeline.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="bento-card group flex flex-col justify-between p-6 transition duration-200 hover:-translate-y-1 hover:border-navy/20"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy text-white transition group-hover:bg-coral">
                      <step.icon size={19} />
                    </div>
                    <span className="font-serif text-2xl font-bold text-border transition group-hover:text-coral/40">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.text}
                  </p>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <span className="inline-flex rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold text-muted">
                    {step.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-coral">
              Pricing
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy sm:text-4xl">
              Simple plans for solo builders &amp; teams
            </h2>
            <p className="mt-3 text-sm text-muted sm:text-base">
              Start free with core campaign generation, then upgrade when you
              automate scheduled multi-channel publishing.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-[24px] p-6 sm:p-7 ${
                  plan.highlighted
                    ? "bg-navy-dark text-white ring-2 ring-coral shadow-[0_20px_50px_rgba(14,15,18,0.2)]"
                    : "bento-card"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-base font-bold ${
                        plan.highlighted ? "text-white" : "text-navy"
                      }`}
                    >
                      {plan.name}
                    </h3>
                    {plan.highlighted && (
                      <span className="rounded-full bg-coral/20 px-2.5 py-0.5 text-[10px] font-semibold text-coral">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span
                      className={`font-serif text-4xl font-bold ${
                        plan.highlighted ? "text-white" : "text-navy"
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-xs ${
                        plan.highlighted ? "text-white/60" : "text-muted"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      plan.highlighted ? "text-white/70" : "text-muted"
                    }`}
                  >
                    {plan.description}
                  </p>

                  <ul
                    className={`mt-6 space-y-2.5 border-t pt-5 text-xs ${
                      plan.highlighted
                        ? "border-white/10 text-white/85"
                        : "border-border text-navy/85"
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check
                          size={14}
                          className="shrink-0 text-coral"
                          strokeWidth={2.5}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={session ? "/dashboard" : plan.ctaHref}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-semibold transition ${
                    plan.highlighted
                      ? "bg-coral text-white shadow-[0_8px_20px_rgba(242,84,45,0.35)] hover:opacity-95"
                      : "border border-border bg-white text-navy hover:border-navy/30 hover:bg-surface-subtle"
                  }`}
                >
                  {session ? "Open in Studio" : plan.ctaLabel}
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Obsidian CTA Banner */}
        <section className="mt-24">
          <div className="relative overflow-hidden rounded-[28px] bg-navy-dark px-6 py-12 text-center text-white shadow-[0_20px_50px_rgba(14,15,18,0.18)] sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-coral/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-coral/15 blur-3xl" />

            <div className="relative mx-auto max-w-xl">
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                Ready to automate your next launch?
              </h2>
              <p className="mt-3 text-sm text-white/65 sm:text-base">
                Create your workspace and generate a complete multi-channel
                campaign in under a minute.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.4)] transition hover:opacity-95"
                  >
                    Open Dashboard
                    <ArrowUpRight size={16} />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(242,84,45,0.4)] transition hover:opacity-95"
                    >
                      Launch Studio Free
                      <ArrowUpRight size={16} />
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Log in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Complete SaaS Footer */}
      <footer className="border-t border-border bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Link href="/" className="inline-flex items-center">
                <MarketFlowLogo size={34} showWordmark darkText />
              </Link>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted">
                Autonomous marketing studio that turns a single product input
                into SEO blogs, studio banners, social copy, and scheduled
                multi-channel publishing.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-navy">
                  Product
                </p>
                <ul className="mt-3.5 space-y-2.5 text-xs text-muted">
                  <li>
                    <a href="#workflow" className="transition hover:text-navy">
                      How it works
                    </a>
                  </li>
                  <li>
                    <a href="#preview" className="transition hover:text-navy">
                      Studio Preview
                    </a>
                  </li>
                  <li>
                    <a href="#channels" className="transition hover:text-navy">
                      Integrations
                    </a>
                  </li>
                  <li>
                    <a href="#pricing" className="transition hover:text-navy">
                      Pricing
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-navy">
                  Company
                </p>
                <ul className="mt-3.5 space-y-2.5 text-xs text-muted">
                  <li>
                    <Link href="/about" className="transition hover:text-navy">
                      About
                    </Link>
                  </li>
                  {session ? (
                    <li>
                      <Link
                        href="/dashboard"
                        className="transition hover:text-navy"
                      >
                        Dashboard
                      </Link>
                    </li>
                  ) : (
                    <>
                      <li>
                        <Link
                          href="/login"
                          className="transition hover:text-navy"
                        >
                          Log in
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/register"
                          className="transition hover:text-navy"
                        >
                          Create workspace
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-navy">
                  Workspace
                </p>
                <ul className="mt-3.5 space-y-2.5 text-xs text-muted">
                  <li>
                    <Link
                      href="/dashboard/integrations"
                      className="transition hover:text-navy"
                    >
                      Connected Channels
                    </Link>
                  </li>
                  <li>
                    <span className="text-muted-light">
                      OAuth &amp; Queue Worker
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row">
            <p>© 2026 MarketFlow AI. All rights reserved.</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-3 py-1 text-[11px] font-medium text-navy">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}