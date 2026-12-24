import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Deletion Instructions | MarketFlow AI",
  description: "How to request deletion of data associated with MarketFlow AI and connected Meta accounts.",
};

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground sm:px-6">
      <article className="mx-auto max-w-3xl rounded-[28px] border border-border bg-white p-7 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-semibold text-coral hover:underline">← Back to MarketFlow AI</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-coral">Account &amp; privacy</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-navy">Data Deletion Instructions</h1>
        <p className="mt-3 text-sm text-muted">Effective date: December 24, 2026</p>
        <p className="mt-7 leading-7 text-muted">
          You can request deletion of personal information and data associated with your MarketFlow AI account, including information received through a connected Meta or Instagram account.
        </p>

        <section className="mt-9">
          <h2 className="text-lg font-bold text-navy">How to request deletion</h2>
          <ol className="mt-3 list-decimal space-y-3 pl-5 leading-7 text-muted">
            <li>Send an email to <a className="font-semibold text-coral hover:underline" href="mailto:pisarogaming@gmail.com?subject=MarketFlow%20AI%20data%20deletion%20request">pisarogaming@gmail.com</a> with the subject <strong>MarketFlow AI data deletion request</strong>.</li>
            <li>Use the email address associated with your MarketFlow AI account and identify the connected service, such as Instagram, if your request concerns a social integration. Do not include passwords or access tokens.</li>
            <li>We may ask for reasonable information to verify that you control the account before processing the request.</li>
          </ol>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold text-navy">What happens next</h2>
          <p className="mt-2 leading-7 text-muted">
            After verifying your request, we will delete or de-identify the relevant personal information and connected-account data from active systems, including stored integration credentials where applicable. We aim to complete verified requests within 30 days. Limited information may be retained where required by law, for security, to resolve disputes, or in protected backups until those backups expire.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold text-navy">Remove MarketFlow AI from Meta</h2>
          <p className="mt-2 leading-7 text-muted">
            You can also remove MarketFlow AI from the Apps and Websites or Business Integrations area of your Meta account settings. Removing the app at Meta revokes its future access through that authorization, but you should also send us a deletion request if you want MarketFlow AI to delete information already stored in your workspace.
          </p>
        </section>

        <section className="mt-9 border-t border-border pt-7">
          <h2 className="text-lg font-bold text-navy">Need help?</h2>
          <p className="mt-2 leading-7 text-muted">Contact <a className="font-semibold text-coral hover:underline" href="mailto:pisarogaming@gmail.com">pisarogaming@gmail.com</a>.</p>
        </section>
        <div className="mt-8 flex flex-wrap gap-4 border-t border-border pt-6 text-sm font-semibold">
          <Link className="text-coral hover:underline" href="/privacy">Privacy Policy</Link>
          <Link className="text-coral hover:underline" href="/terms">Terms of Service</Link>
        </div>
      </article>
    </main>
  );
}
