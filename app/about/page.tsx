import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Layers,
  Cpu,
  Send,
  ShieldCheck,
  Sparkles,
  Database,
} from "lucide-react";
import MarketFlowLogo from "@/components/MarketFlowLogo";
import { getSession } from "@/lib/session";

const pillars = [
  {
    icon: Layers,
    badge: "Single Brief",
    title: "One input, multi-channel output",
    description:
      "Instead of writing separate prompts for blogs, social captions, and banners, founders enter product details once and generate a unified campaign.",
  },
  {
    icon: Cpu,
    badge: "Multimodal Pipeline",
    title: "Text + visual orchestration",
    description:
      "Combines structured product context with AI copywriting and studio visual generation so every asset shares the same positioning and tone.",
  },
  {
    icon: Send,
    badge: "Queue & Delivery",
    title: "Automated multi-channel publishing",
    description:
      "Schedules and dispatches approved assets across WordPress, LinkedIn, Instagram, and X without manual copy-pasting.",
  },
  {
    icon: ShieldCheck,
    badge: "Session Security",
    title: "Clean workspace isolation",
    description:
      "Built with Next.js App Router, Prisma, and encrypted session handling so each creator's campaigns and connected channels stay organized.",
  },
];

const architectureStack = [
  {
    layer: "Frontend & UI",
    stack: "Next.js (App Router) · React · Tailwind CSS",
    detail:
      "Responsive bento & glassmorphic studio UI with real-time campaign states.",
  },
  {
    layer: "Data & Persistence",
    stack: "Prisma ORM · PostgreSQL / SQLite",
    detail:
      "Stores products, generated campaign assets, channel tokens, and publish schedules.",
  },
  {
    layer: "AI & Automation Engine",
    stack: "Multimodal AI + Background Queue Worker",
    detail:
      "Generates SEO articles, social posts, and marketing banners, then runs timed publishes.",
  },
];

export default async function AboutPage() {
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
            <Link href="/#workflow" className="transition hover:text-navy">
              How it works
            </Link>
            <Link href="/#preview" className="transition hover:text-navy">
              Studio Preview
            </Link>
            <Link href="/#channels" className="transition hover:text-navy">
              Integrations
            </Link>
            <Link href="/#pricing" className="transition hover:text-navy">
              Pricing
            </Link>
            <Link href="/about" className="font-bold text-coral">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-2 text-navy transition hover:bg-surface-subtle"
            >
              <ArrowLeft size={13} />
              Home
            </Link>
            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-white transition hover:bg-coral"
              >
                Open Dashboard
                <ArrowUpRight size={14} />
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-navy-dark px-4 py-2 text-white transition hover:bg-coral"
              >
                Get started
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-2xs">
            <Sparkles size={13} className="text-coral" />
            About MarketFlow AI
          </div>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-navy sm:text-5xl">
            Built to turn product launches into{" "}
            <span className="text-coral">repeatable momentum.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Launching a product usually means stitching together separate writing
            tools, image editors, and social schedulers. MarketFlow AI unifies
            briefing, multimodal generation, and scheduled publishing into one
            focused studio.
          </p>
        </section>

        {/* Mission Bento Strip */}
        <section className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="bg-flame-mesh flex flex-col justify-between rounded-[24px] p-7 text-white lg:col-span-5">
            <div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
                Core Philosophy
              </span>
              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight">
                Less tool-switching. Faster shipping.
              </h2>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-white/85">
              Every campaign starts with real product context—name, pricing,
              audience, and positioning—so generated blogs, banners, and posts
              stay aligned from draft to publish.
            </p>
          </div>

          <div className="bento-card flex flex-col justify-between p-7 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-coral">
                Why We Built It
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-navy sm:text-3xl">
                One workspace from idea to scheduled distribution
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Solo builders, lean startups, and creators often spend more time
                formatting posts for different platforms than improving their
                product. MarketFlow AI automates the repetitive handoffs while
                keeping human control over scheduling and final review.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-5">
              <div>
                <p className="font-serif text-2xl font-bold text-navy">4+</p>
                <p className="text-xs text-muted">Target channels</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-coral">3-Step</p>
                <p className="text-xs text-muted">Input to queue flow</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-navy">1 Studio</p>
                <p className="text-xs text-muted">Unified asset hub</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Key Pillars */}
        <section className="mt-20">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-coral">
              How It&apos;s Designed
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy">
              What powers the platform
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {pillars.map((item) => (
              <div key={item.title} className="bento-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
                    <item.icon size={18} />
                  </div>
                  <span className="rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold text-muted">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* System Architecture Summary */}
        <section className="mt-20">
          <div className="bento-card p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 border-b border-border pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral/15 text-coral">
                  <Database size={18} />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-navy">
                    System Architecture Overview
                  </h2>
                  <p className="text-xs text-muted">
                    Modular full-stack structure behind MarketFlow AI
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {architectureStack.map((block) => (
                <div
                  key={block.layer}
                  className="rounded-2xl border border-border bg-surface-subtle/60 p-4"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-coral">
                    {block.layer}
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-navy">
                    {block.stack}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {block.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Obsidian CTA */}
        <section className="mt-20">
          <div className="relative overflow-hidden rounded-[28px] bg-navy-dark px-6 py-12 text-center text-white shadow-[0_20px_50px_rgba(14,15,18,0.18)] sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-coral/25 blur-3xl" />
            <div className="relative mx-auto max-w-xl">
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                See the workflow in action
              </h2>
              <p className="mt-3 text-sm text-white/65">
                Jump into your workspace to generate campaigns and manage
                publishing queues.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95"
                  >
                    Back to Dashboard
                    <ArrowUpRight size={16} />
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95"
                  >
                    Create workspace
                    <ArrowUpRight size={16} />
                  </Link>
                )}
                <Link
                  href="/"
                  className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Back to Home
                </Link>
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
                    <Link href="/#workflow" className="transition hover:text-navy">
                      How it works
                    </Link>
                  </li>
                  <li>
                    <Link href="/#preview" className="transition hover:text-navy">
                      Studio Preview
                    </Link>
                  </li>
                  <li>
                    <Link href="/#channels" className="transition hover:text-navy">
                      Integrations
                    </Link>
                  </li>
                  <li>
                    <Link href="/#pricing" className="transition hover:text-navy">
                      Pricing
                    </Link>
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