import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Layers,
  Cpu,
  Send,
  ShieldCheck,
  Database,
} from "lucide-react";
import MarketFlowLogo from "@/components/MarketFlowLogo";
import { getSession } from "@/lib/session";

const pillars = [
  {
    icon: Layers,
    tag: "Single Brief",
    title: "One input, multi-channel output",
    text: "Instead of writing separate prompts for blogs, social captions, and banners, founders enter product details once and generate a unified campaign.",
  },
  {
    icon: Cpu,
    tag: "Multimodal Pipeline",
    title: "Text + visual orchestration",
    text: "Combines structured product context with AI copywriting and studio visual generation so every asset shares the same positioning and tone.",
  },
  {
    icon: Send,
    tag: "Queue & Delivery",
    title: "Automated multi-channel publishing",
    text: "Schedules and dispatches approved assets across WordPress, LinkedIn, Instagram, and X without manual copy-pasting.",
  },
  {
    icon: ShieldCheck,
    tag: "Session Security",
    title: "Clean workspace isolation",
    text: "Built with Next.js App Router, Prisma, and encrypted session handling so each creator's campaigns and connected channels stay organized.",
  },
];

const architecture = [
  {
    label: "FRONTEND & UI",
    stack: "Next.js (App Router) · React · Tailwind CSS",
    text: "Responsive bento & editorial studio UI with real-time campaign states.",
  },
  {
    label: "DATA & PERSISTENCE",
    stack: "Prisma ORM · PostgreSQL / SQLite",
    text: "Stores products, generated campaign assets, channel tokens, and publish schedules.",
  },
  {
    label: "AI & AUTOMATION ENGINE",
    stack: "Multimodal AI + Background Queue Worker",
    text: "Generates SEO articles, social posts, and marketing banners, then runs timed publishes.",
  },
];

const stats = [
  { value: "4+", label: "Target channels", accent: false },
  { value: "3-Step", label: "Input to queue flow", accent: true },
  { value: "1 Studio", label: "Unified asset hub", accent: false },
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
            <Link href="/about" className="text-coral">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-2 text-navy transition hover:border-navy/30 hover:bg-surface-subtle"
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
        {/* Editorial Hero Section */}
        <section className="mx-auto max-w-4xl text-center">
          <div
            className="animate-hero-in inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted"
            style={{ animationDelay: "0ms" }}
          >
            <span className="h-px w-6 bg-border" />
            <span>About MarketFlow AI</span>
            <span className="h-px w-6 bg-border" />
          </div>

          <h1
            className="animate-hero-in mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-navy sm:text-6xl lg:text-[64px]"
            style={{
              fontFamily: "var(--font-display)",
              animationDelay: "90ms",
            }}
          >
            Built to turn product launches into
            <br />
            <span
              className="animate-flame-text inline-block pr-2 font-normal italic tracking-[-0.01em]"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              repeatable momentum.
            </span>
          </h1>

          <p
            className="animate-hero-in mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]"
            style={{ animationDelay: "180ms" }}
          >
            Launching a product usually means stitching together separate
            writing tools, image editors, and social schedulers.{" "}
            <span className="font-medium text-navy">MarketFlow AI</span>{" "}
            unifies briefing, multimodal generation, and scheduled publishing
            into one focused studio.
          </p>
        </section>

        {/* Core Philosophy + Why We Built It */}
        <section
          className="animate-hero-in mt-16 grid grid-cols-1 gap-5 lg:grid-cols-12"
          style={{ animationDelay: "260ms" }}
        >
          {/* Left: Silky Flame-Orange Editorial Card (Matches Home Bento) */}
          <div className="bg-flame-mesh relative flex flex-col justify-between overflow-hidden rounded-[26px] p-7 text-white shadow-[0_20px_48px_rgba(255,84,33,0.22),inset_0_1px_0_rgba(255,255,255,0.26)] sm:p-8 lg:col-span-5">
            {/* Subtle Obsidian Bottom-Left Depth Anchor */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(ellipse 72% 72% at 6% 94%, rgba(14, 11, 10, 0.72) 0%, rgba(24, 13, 9, 0.28) 48%, transparent 78%)",
              }}
              className="pointer-events-none absolute -inset-4 blur-[18px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />

            <div className="relative z-10">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/75">
                Core Philosophy
              </p>
              <h2
                className="mt-4 text-4xl font-normal leading-[1.02] tracking-[-0.025em] text-white sm:text-[42px]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                Less tool-switching.
                <br />
                <span className="italic text-white/80">Faster shipping.</span>
              </h2>
            </div>

            <div className="relative z-10 mt-10 border-t border-white/20 pt-5">
              <p className="text-xs leading-relaxed text-white/85 sm:text-[13px]">
                Every campaign starts with real product context — name, pricing,
                audience, and positioning — so generated blogs, banners, and
                posts stay aligned from draft to publish.
              </p>
            </div>
          </div>

          {/* Right: Why We Built It Card */}
          <div className="bento-card flex flex-col justify-between rounded-[26px] p-7 sm:p-8 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-coral">
                Why We Built It
              </p>
              <h2
                className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.03em] text-navy sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                One workspace from idea to{" "}
                <span
                  className="font-normal italic tracking-[-0.01em] text-coral"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  scheduled distribution.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-[15px]">
                Solo builders, lean startups, and creators often spend more time
                formatting posts for different platforms than improving their
                product. MarketFlow AI automates the repetitive handoffs while
                keeping human control over scheduling and final review.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p
                    className={`text-2xl font-semibold tracking-[-0.03em] sm:text-3xl ${stat.accent ? "text-coral" : "text-navy"
                      }`}
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It's Designed — 4 Pillars */}
        <section className="mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">
                How It&apos;s Designed
              </p>
              <h2
                className="mt-2.5 text-3xl font-semibold tracking-[-0.03em] text-navy sm:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                What powers the{" "}
                <span
                  className="font-normal italic tracking-[-0.01em] text-coral"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  platform.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted">
              Four tightly coupled layers built to keep every campaign fast,
              consistent, and isolated per workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="bento-card group flex flex-col justify-between rounded-[24px] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-navy/20 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-dark text-white transition-colors duration-300 group-hover:bg-coral">
                    <item.icon size={19} />
                  </div>
                  <span className="rounded-full border border-border bg-surface-subtle px-3 py-1 font-mono text-[10.5px] font-semibold text-muted">
                    {item.tag}
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="text-base font-bold tracking-tight text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* System Architecture Overview */}
        <section className="mt-16">
          <div className="rounded-[28px] border border-border bg-white p-6 shadow-[0_14px_44px_rgba(14,15,18,0.04)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral/10 text-coral">
                  <Database size={19} />
                </div>
                <div>
                  <h2
                    className="text-xl font-semibold tracking-[-0.02em] text-navy sm:text-2xl"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    System Architecture Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Modular full-stack structure behind MarketFlow AI
                  </p>
                </div>
              </div>

              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-light">
                3-Layer Stack
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {architecture.map((layer) => (
                <div
                  key={layer.label}
                  className="rounded-2xl border border-border bg-surface-subtle/55 p-5 transition hover:border-navy/20 hover:bg-white"
                >
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-coral">
                    {layer.label}
                  </p>
                  <p className="mt-2.5 text-sm font-bold text-navy">
                    {layer.stack}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {layer.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sleek Horizontal Obsidian-Flame CTA Banner (Matches Home) */}
        <section className="mt-20">
          <div className="relative overflow-hidden rounded-[28px] border border-black/10 bg-[#0A0B0F] px-6 py-10 text-white shadow-[0_24px_64px_rgba(14,15,18,0.18)] sm:px-11 sm:py-12">
            {/* Bottom-Right Molten Flame Horizon Glow */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(ellipse 62% 85% at 86% 115%, #ff8a4c 0%, #ff5421 30%, rgba(180, 44, 10, 0.4) 58%, transparent 82%)",
              }}
              className="pointer-events-none absolute inset-0 blur-[24px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />

            <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-coral">
                  Live Workspace
                </p>
                <h2
                  className="mt-2.5 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  See the workflow{" "}
                  <span
                    className="font-normal italic tracking-[-0.01em] text-white/85"
                    style={{ fontFamily: "var(--font-editorial)" }}
                  >
                    in action.
                  </span>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/65">
                  Jump into your workspace to generate multi-channel campaigns
                  and manage publishing queues automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A0B0F] shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95"
                  >
                    <span>Back to Dashboard</span>
                    <ArrowUpRight
                      size={15}
                      className="text-coral transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0A0B0F] shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95"
                  >
                    <span>Get started free</span>
                    <ArrowUpRight
                      size={15}
                      className="text-coral transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                )}

                <Link
                  href="/"
                  className="rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.1]"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Complete SaaS Footer (Synced with Home — Zero Dots) */}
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
                    <Link
                      href="/#workflow"
                      className="transition hover:text-navy"
                    >
                      How it works
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#preview"
                      className="transition hover:text-navy"
                    >
                      Studio Preview
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#channels"
                      className="transition hover:text-navy"
                    >
                      Integrations
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#pricing"
                      className="transition hover:text-navy"
                    >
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
                    <Link href="/about" className="text-navy font-medium">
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
            <div className="flex items-center gap-3 font-mono text-[11px] text-muted-light">
              <a
                href="https://www.linkedin.com/in/lalit-prajapat-019033206/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-navy"
              >
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <span className="cursor-default">X</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.instagram.com/_lalitprajapat47_/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-navy"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}