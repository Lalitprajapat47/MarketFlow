import { Briefcase, X as XIcon, Globe2 } from "lucide-react";
import type { SocialAccount } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { disconnectAccount } from "./actions";
import { ConnectWordPressForm } from "@/components/dashboard/ConnectWordPressForm";

const ERROR_MESSAGES: Record<string, string> = {
  linkedin_not_configured: "LinkedIn isn't configured — add LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET to .env.",
  linkedin_state: "LinkedIn sign-in didn't complete — please try again.",
  linkedin_token: "LinkedIn rejected the sign-in — please try again.",
  x_not_configured: "X isn't configured — add X_CLIENT_ID and X_CLIENT_SECRET to .env.",
  x_state: "X sign-in didn't complete — please try again.",
  x_token: "X rejected the sign-in — please try again.",
};

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; connected?: string }>;
}) {
  const { error, connected } = await searchParams;
  const session = await getSession();
  const accounts = await prisma.socialAccount.findMany({
    where: { userId: session!.sub },
  });

  const linkedin = accounts.find((a: SocialAccount) => a.platform === "LINKEDIN");
  const x = accounts.find((a: SocialAccount) => a.platform === "X");
  const wordpress = accounts.find((a: SocialAccount) => a.platform === "WORDPRESS");

  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Integrations
      </h1>
      <p className="mb-6 text-sm text-muted">
        Connect the platforms MarketFlow AI will publish to on your behalf.
      </p>

      {error && (
        <div className="mb-6 rounded-lg bg-coral-soft px-4 py-3 text-sm text-coral">
          {ERROR_MESSAGES[error] || "Something went wrong. Please try again."}
        </div>
      )}
      {connected && (
        <div className="mb-6 rounded-lg bg-teal-soft px-4 py-3 text-sm text-teal">
          {connected === "linkedin" ? "LinkedIn" : "X"} connected successfully.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {/* LinkedIn */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-navy text-white">
            <Briefcase size={17} />
          </div>
          <h3 className="mb-1 font-semibold text-navy">LinkedIn</h3>
          {linkedin ? (
            <>
              <p className="mb-4 text-sm text-teal">
                Connected as {linkedin.accountLabel}
              </p>
              <form action={disconnectAccount.bind(null, "LINKEDIN")}>
                <button
                  type="submit"
                  className="w-full rounded-lg border border-border py-2 text-sm font-medium text-coral hover:bg-coral-soft"
                >
                  Disconnect
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">Not connected</p>
              <a
                href="/api/integrations/linkedin/connect"
                className="block w-full rounded-lg bg-navy py-2 text-center text-sm font-medium text-white hover:bg-navy-dark"
              >
                Connect with LinkedIn
              </a>
            </>
          )}
        </div>

        {/* X */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-navy-dark text-white">
            <XIcon size={17} />
          </div>
          <h3 className="mb-1 font-semibold text-navy">X</h3>
          {x ? (
            <>
              <p className="mb-4 text-sm text-teal">
                Connected as {x.accountLabel}
              </p>
              <form action={disconnectAccount.bind(null, "X")}>
                <button
                  type="submit"
                  className="w-full rounded-lg border border-border py-2 text-sm font-medium text-coral hover:bg-coral-soft"
                >
                  Disconnect
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="mb-2 text-sm text-muted">Not connected</p>
              <a
                href="/api/integrations/x/connect"
                className="mb-2 block w-full rounded-lg bg-navy-dark py-2 text-center text-sm font-medium text-white hover:opacity-90"
              >
                Connect with X
              </a>
            </>
          )}
          <p className="mt-3 text-xs text-muted-light">
            Note: X has required a paid Basic API plan ($100/mo) to publish
            posts since 2023 — there's no free posting tier.
          </p>
        </div>

        {/* WordPress */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-teal text-white">
            <Globe2 size={17} />
          </div>
          <h3 className="mb-1 font-semibold text-navy">WordPress</h3>
          {wordpress ? (
            <>
              <p className="mb-4 truncate text-sm text-teal">
                Connected: {wordpress.accountLabel}
              </p>
              <form action={disconnectAccount.bind(null, "WORDPRESS")}>
                <button
                  type="submit"
                  className="w-full rounded-lg border border-border py-2 text-sm font-medium text-coral hover:bg-coral-soft"
                >
                  Disconnect
                </button>
              </form>
            </>
          ) : (
            <ConnectWordPressForm />
          )}
        </div>
      </div>
    </div>
  );
}
