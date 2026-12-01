
import {
  Briefcase,
  X as XIcon,
  Globe2,
  Camera,
  CheckCircle2,
  AlertCircle,
  Plug,
} from "lucide-react";

import type { SocialAccount } from "@prisma/client";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

import {
  connectInstagram,
  disconnectAccount,
} from "./actions";

import { ConnectWordPressForm } from "@/components/dashboard/ConnectWordPressForm";

const ERROR_MESSAGES: Record<string, string> = {
  linkedin_not_configured:
    "LinkedIn isn't configured. Check LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in your environment.",
  linkedin_state:
    "LinkedIn sign-in didn't complete. Please try again.",
  linkedin_token:
    "LinkedIn rejected the sign-in. Please try again.",

  x_not_configured:
    "X isn't configured. Check X_CLIENT_ID and X_CLIENT_SECRET in your environment.",
  x_state:
    "X sign-in didn't complete. Please try again.",
  x_token:
    "X rejected the sign-in. Please try again.",

  instagram_not_configured:
    "Instagram isn't configured. Check your Instagram credentials.",
  instagram_callback:
    "Instagram connection failed. Check the server logs.",
  instagram_state:
    "Instagram sign-in didn't complete. Please try again.",
};

const connectedPlatformNames: Record<string, string> = {
  linkedin: "LinkedIn",
  x: "X",
  wordpress: "WordPress",
  instagram: "Instagram",
};

const cardClass =
  "flex min-w-0 flex-col rounded-2xl border border-border bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-navy/20 hover:shadow-md";

const connectButtonClass =
  "inline-flex w-full items-center justify-center rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy-dark";

const disconnectButtonClass =
  "inline-flex w-full items-center justify-center rounded-xl border border-border px-4 py-3 text-sm font-semibold text-coral transition hover:border-coral/30 hover:bg-coral-soft";

function ConnectionStatus({ connected }: { connected: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        connected
          ? "bg-teal-soft text-teal"
          : "bg-background text-muted"
      }`}
    >
      {connected ? (
        <CheckCircle2 size={12} />
      ) : (
        <Plug size={12} />
      )}
      {connected ? "Connected" : "Not connected"}
    </span>
  );
}

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    connected?: string;
  }>;
}) {
  const { error, connected } = await searchParams;

  const session = await getSession();

  if (!session) {
    return null;
  }

  const accounts = await prisma.socialAccount.findMany({
    where: {
      userId: session.sub,
    },
  });

  const linkedin = accounts.find(
    (account: SocialAccount) => account.platform === "LINKEDIN"
  );

  const x = accounts.find(
    (account: SocialAccount) => account.platform === "X"
  );

  const wordpress = accounts.find(
    (account: SocialAccount) => account.platform === "WORDPRESS"
  );

  const instagram = accounts.find(
    (account: SocialAccount) => account.platform === "INSTAGRAM"
  );

  const connectedCount = accounts.length;

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-coral-soft text-coral">
          <Plug size={21} />
        </div>

        <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
          Integrations
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Connect the platforms MarketFlow AI will publish to on your behalf.
          Manage your connected accounts from one place.
        </p>
      </div>

      {/* Connection Summary */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal">
            <Globe2 size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-navy">
              Platform connections
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Your connected publishing accounts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tabular-nums text-navy">
            {connectedCount}
          </span>
          <span className="text-sm text-muted">/ 4 connected</span>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-coral/20 bg-coral-soft p-4"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-coral" />

          <div className="min-w-0">
            <p className="mb-1 text-sm font-semibold text-coral">
              Connection failed
            </p>
            <p className="break-words text-sm leading-relaxed text-coral">
              {ERROR_MESSAGES[error] ||
                "Something went wrong. Please try again."}
            </p>
          </div>
        </div>
      )}

      {/* Success Message */}
      {connected && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-teal/20 bg-teal-soft p-4"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal" />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-teal">
              Connection successful
            </p>
            <p className="mt-1 break-words text-sm text-teal">
              {connectedPlatformNames[connected] || connected} connected
              successfully.
            </p>
          </div>
        </div>
      )}

      {/* Platform Cards */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* LinkedIn */}
        <div className={cardClass}>
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
              <Briefcase size={19} />
            </div>

            <ConnectionStatus connected={!!linkedin} />
          </div>

          <h3 className="mb-1 font-semibold text-navy">
            LinkedIn
          </h3>

          <p className="mb-5 min-h-10 break-words text-sm leading-relaxed text-muted">
            {linkedin
              ? `Connected as ${linkedin.accountLabel}`
              : "Connect your LinkedIn account to publish professional posts."}
          </p>

          <div className="mt-auto">
            {linkedin ? (
              <form action={disconnectAccount.bind(null, "LINKEDIN")}>
                <button type="submit" className={disconnectButtonClass}>
                  Disconnect
                </button>
              </form>
            ) : (
              <a
                href="/api/integrations/linkedin/connect"
                className={connectButtonClass}
              >
                Connect LinkedIn
              </a>
            )}
          </div>
        </div>

        {/* X */}
        <div className={cardClass}>
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-dark text-white">
              <XIcon size={19} />
            </div>

            <ConnectionStatus connected={!!x} />
          </div>

          <h3 className="mb-1 font-semibold text-navy">X</h3>

          <p className="mb-5 min-h-10 break-words text-sm leading-relaxed text-muted">
            {x
              ? `Connected as ${x.accountLabel}`
              : "Connect your X account to publish short-form updates."}
          </p>

          <div className="mt-auto">
            {x ? (
              <form action={disconnectAccount.bind(null, "X")}>
                <button type="submit" className={disconnectButtonClass}>
                  Disconnect
                </button>
              </form>
            ) : (
              <a
                href="/api/integrations/x/connect"
                className={connectButtonClass}
              >
                Connect X
              </a>
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted-light">
            X requires a paid API plan for publishing.
          </p>
        </div>

        {/* WordPress */}
        <div className={cardClass}>
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal text-white">
              <Globe2 size={19} />
            </div>

            <ConnectionStatus connected={!!wordpress} />
          </div>

          <h3 className="mb-1 font-semibold text-navy">
            WordPress
          </h3>

          <p className="mb-5 min-h-10 break-words text-sm leading-relaxed text-muted">
            {wordpress
              ? `Connected: ${wordpress.accountLabel}`
              : "Connect your WordPress website to publish SEO blog posts."}
          </p>

          <div className="mt-auto">
            {wordpress ? (
              <form action={disconnectAccount.bind(null, "WORDPRESS")}>
                <button type="submit" className={disconnectButtonClass}>
                  Disconnect
                </button>
              </form>
            ) : (
              <ConnectWordPressForm />
            )}
          </div>
        </div>

        {/* Instagram */}
        <div className={cardClass}>
          <div className="mb-4 flex items-start justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white">
              <Camera size={20} />
            </div>

            <ConnectionStatus connected={!!instagram} />
          </div>

          <h3 className="mb-1 font-semibold text-navy">
            Instagram
          </h3>

          <p className="mb-5 min-h-10 break-words text-sm leading-relaxed text-muted">
            {instagram
              ? `Connected as ${instagram.accountLabel}`
              : "Connect your Instagram Professional account to publish captions."}
          </p>

          <div className="mt-auto">
            {instagram ? (
              <form action={disconnectAccount.bind(null, "INSTAGRAM")}>
                <button type="submit" className={disconnectButtonClass}>
                  Disconnect
                </button>
              </form>
            ) : (
              <form action={connectInstagram}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  Connect Instagram
                </button>
              </form>
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted-light">
            Professional Creator or Business account required.
          </p>
        </div>
      </div>
    </div>
  );
}
