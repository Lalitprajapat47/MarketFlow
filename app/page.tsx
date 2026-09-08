import Link from "next/link";
import {
  Sparkles,
  FileText,
  Share2,
  Image as ImageIcon,
  CalendarClock,
} from "lucide-react";

const steps = [
  {
    icon: FileText,
    title: "Describe your product",
    text: "Name, price, description and audience — that's all it takes.",
  },
  {
    icon: Share2,
    title: "AI generates your content",
    text: "SEO blog, social posts and a marketing banner, generated together.",
  },
  {
    icon: CalendarClock,
    title: "Schedule & publish",
    text: "Pick a time and platform — MarketFlow AI publishes it for you.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-serif text-xl font-bold text-navy">
          MarketFlow AI
        </span>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/login" className="text-muted hover:text-navy">
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-navy px-4 py-2 text-white hover:bg-navy-dark"
          >
            Get started
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-12 sm:pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-1 text-xs font-semibold text-coral">
            <Sparkles size={14} /> Multimodal marketing automation
          </span>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-navy sm:text-5xl">
            One product input.
            <br />A complete marketing campaign.
          </h1>
          <p className="mt-5 text-lg text-muted">
            MarketFlow AI turns your product details into an SEO blog, social
            posts and a marketing banner — then schedules and publishes them
            for you.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-coral px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              Create your first campaign
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-border bg-white px-6 py-3 text-sm font-semibold text-navy hover:bg-background"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="rounded-2xl border border-border bg-white p-6"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-navy text-white">
                <step.icon size={18} />
              </div>
              <p className="mb-1 text-xs font-semibold text-coral">
                Step {i + 1}
              </p>
              <h3 className="mb-1.5 font-semibold text-navy">{step.title}</h3>
              <p className="text-sm text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
