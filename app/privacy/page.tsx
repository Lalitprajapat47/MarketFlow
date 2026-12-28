import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | MarketFlow AI",
  description: "How MarketFlow AI collects, uses, stores, and protects information.",
};

const sections = [
  {
    title: "1. Information we collect",
    body: [
      "Account information such as your name, email address, and authentication details when you create or use a MarketFlow AI workspace.",
      "Content and workspace information you provide, including product details, campaign briefs, generated copy, images, schedules, and publishing preferences.",
      "Connected-account information when you choose to connect a third-party service. For social integrations, this may include account identifiers, profile names, access tokens, and permissions granted through that service's authorization flow.",
      "Technical information needed to operate and secure the service, such as device and browser details, log data, and application events.",
    ],
  },
  {
    title: "2. How we use information",
    body: [
      "We use information to provide and maintain your workspace, generate requested marketing content, schedule and publish content to channels you connect, show integration status, provide support, and protect the service from misuse.",
      "We use connected social-account permissions only to provide the integration features you request, such as identifying the selected account and publishing content you have instructed MarketFlow AI to publish.",
    ],
  },
  {
    title: "3. Connected third-party services",
    body: [
      "When you connect a service such as Instagram, you authorize that provider to share the account information and permissions described in its authorization screen. The provider's own terms and privacy policy also apply.",
      "MarketFlow AI does not sell your personal information. We do not use connected social-account credentials to access accounts for purposes unrelated to the integration features you enable.",
      "You can disconnect an integration from your MarketFlow AI dashboard. Disconnecting stops future use of that connection by MarketFlow AI, but may not revoke permissions at the third-party provider; you can also remove the app from that provider's account settings.",
    ],
  },
  {
    title: "4. Storage, security, and retention",
    body: [
      "We use access controls and technical safeguards intended to protect workspace data and connected-account credentials. No method of transmission or storage is completely secure, and we cannot guarantee absolute security.",
      "We retain information for as long as needed to provide the service, meet legitimate operational needs, resolve disputes, and comply with applicable obligations. Connected-account tokens are retained while the integration is connected and may be removed when you disconnect the account or request deletion, subject to limited backup or legal retention needs.",
    ],
  },
  {
    title: "5. Your choices and data deletion",
    body: [
      "You can manage connected channels in your dashboard and request deletion of your MarketFlow AI account or associated personal information by contacting us. We will verify the request and process it subject to applicable legal and operational requirements.",
      "For instructions specifically related to data received through Meta products, visit our Data Deletion Instructions page.",
    ],
  },
  {
    title: "6. Children's privacy",
    body: [
      "MarketFlow AI is intended for business and professional use and is not directed to children. Do not use the service if you are not legally able to enter into the applicable agreement.",
    ],
  },
  {
    title: "7. Changes to this policy",
    body: [
      "We may update this policy as the service or applicable requirements change. The updated version will be published on this page with a revised effective date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground sm:px-6">
      <article className="mx-auto max-w-3xl rounded-[28px] border border-border bg-white p-7 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-semibold text-coral hover:underline">← Back to MarketFlow AI</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-coral">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-navy">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted">Effective date: December 24, 2026</p>
        <p className="mt-7 leading-7 text-muted">
          This Privacy Policy explains how MarketFlow AI (&quot;MarketFlow AI&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) handles information when you use our website, workspace, content-generation tools, scheduling features, and connected publishing integrations.
        </p>
        <div className="mt-9 space-y-8">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-bold text-navy">{section.title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted">
                {section.body.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
        <section className="mt-9 border-t border-border pt-7">
          <h2 className="text-lg font-bold text-navy">Contact</h2>
          <p className="mt-2 leading-7 text-muted">For privacy questions or data requests, contact <a className="font-semibold text-coral hover:underline" href="mailto:pisarogaming@gmail.com">pisarogaming@gmail.com</a>.</p>
        </section>
        <div className="mt-8 flex flex-wrap gap-4 border-t border-border pt-6 text-sm font-semibold">
          <Link className="text-coral hover:underline" href="/terms">Terms of Service</Link>
          <Link className="text-coral hover:underline" href="/data-deletion">Data Deletion Instructions</Link>
        </div>
      </article>
    </main>
  );
}
