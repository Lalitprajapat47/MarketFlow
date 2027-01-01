import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | MarketFlow AI",
  description: "Terms governing use of the MarketFlow AI platform.",
};

const sections = [
  {
    title: "1. Using MarketFlow AI",
    text: "MarketFlow AI provides tools to create marketing content, manage campaigns, connect supported third-party channels, and schedule or publish content. You are responsible for the accuracy of information you submit and for reviewing generated content before publication.",
  },
  {
    title: "2. Your account",
    text: "Keep your login credentials confidential and provide accurate account information. You are responsible for activity carried out through your account. Notify us promptly if you believe your account has been accessed without permission.",
  },
  {
    title: "3. Your content and permissions",
    text: "You retain responsibility for the product information, text, images, and other materials you submit. You must have the rights and permissions needed to use those materials and to publish them to connected services. You grant MarketFlow AI the limited permission needed to host, process, transform, and transmit your content solely to provide the features you request.",
  },
  {
    title: "4. Third-party integrations",
    text: "Connecting Instagram, LinkedIn, WordPress, X, or another third-party service is optional. Your use of those services is also governed by their terms and policies. You are responsible for maintaining the required account type, permissions, and authorization with each provider. Providers may change or restrict their APIs, which can affect integration availability.",
  },
  {
    title: "5. AI-generated content",
    text: "AI-generated text and visuals may be inaccurate, incomplete, or unsuitable for a particular purpose. You must review all generated materials for accuracy, rights, compliance, and suitability before using or publishing them. MarketFlow AI does not guarantee engagement, reach, sales, search rankings, or other business results.",
  },
  {
    title: "6. Acceptable use",
    text: "Do not use the service to violate laws, infringe intellectual-property or privacy rights, distribute harmful or deceptive content, interfere with the service, bypass provider limits, or access accounts and data without authorization.",
  },
  {
    title: "7. Availability and changes",
    text: "We may update, suspend, or discontinue features to maintain or improve the service, respond to provider changes, or address security and operational needs. We aim to keep the service available but do not guarantee uninterrupted or error-free operation.",
  },
  {
    title: "8. Disclaimer and limitation",
    text: "To the extent permitted by applicable law, the service is provided on an 'as is' and 'as available' basis. MarketFlow AI is not responsible for decisions made solely on the basis of generated content or for outages and changes caused by third-party providers.",
  },
  {
    title: "9. Suspension or termination",
    text: "You may stop using MarketFlow AI at any time. We may restrict or suspend access where reasonably necessary to protect users, the service, third parties, or to address a violation of these terms.",
  },
  {
    title: "10. Changes to these terms",
    text: "We may revise these terms from time to time. Updated terms will be posted on this page with a revised effective date. Continued use after the updated terms take effect means you accept the revised terms, to the extent permitted by law.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground sm:px-6">
      <article className="mx-auto max-w-3xl rounded-[28px] border border-border bg-white p-7 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-semibold text-coral hover:underline">← Back to MarketFlow AI</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-coral">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-navy">Terms of Service</h1>
        <p className="mt-3 text-sm text-muted">Effective date: December 24, 2026</p>
        <p className="mt-7 leading-7 text-muted">
          These Terms of Service (&quot;Terms&quot;) govern your access to and use of MarketFlow AI. By creating an account or using the service, you agree to these Terms.
        </p>
        <div className="mt-9 space-y-7">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-bold text-navy">{section.title}</h2>
              <p className="mt-2 leading-7 text-muted">{section.text}</p>
            </section>
          ))}
        </div>
        <section className="mt-9 border-t border-border pt-7">
          <h2 className="text-lg font-bold text-navy">Contact</h2>
          <p className="mt-2 leading-7 text-muted">Questions about these Terms can be sent to <a className="font-semibold text-coral hover:underline" href="mailto:pisarogaming@gmail.com">pisarogaming@gmail.com</a>.</p>
        </section>
        <div className="mt-8 border-t border-border pt-6 text-sm font-semibold">
          <Link className="text-coral hover:underline" href="/privacy">Privacy Policy</Link>
        </div>
      </article>
    </main>
  );
}
