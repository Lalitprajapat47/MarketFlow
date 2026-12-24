import Link from "next/link";
import { LuxuryPricing } from "@/components/landing/LuxuryPricing";
import { LuxuryCtaBanner } from "@/components/landing/LuxuryCtaBanner";
import {
  FileText,
  Share2,
  CalendarClock,
  ArrowUpRight,
} from "lucide-react";
import MarketFlowLogo from "@/components/MarketFlowLogo";
import { AnimatedHero } from "@/components/landing/AnimatedHero";
import { AnimatedBentoPreview } from "@/components/landing/AnimatedBentoPreview";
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
        <AnimatedHero isLoggedIn={Boolean(session)} />
        <AnimatedBentoPreview />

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

        <LuxuryPricing isLoggedIn={Boolean(session)} />
        <LuxuryCtaBanner isLoggedIn={Boolean(session)} />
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
            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-muted">
              <Link href="/privacy" className="transition hover:text-coral">Privacy Policy</Link>
              <Link href="/terms" className="transition hover:text-coral">Terms of Service</Link>
              <Link href="/data-deletion" className="transition hover:text-coral">Data Deletion</Link>
            </div>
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