
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  Sparkles,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { SocialAccount } from "@prisma/client";
import { ScheduleForm } from "@/components/dashboard/ScheduleForm";

export default async function NewScheduledPostPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const [campaigns, accounts] = await Promise.all([
    prisma.campaign.findMany({
      where: { userId: session.sub, content: { isNot: null } },
      include: {
        content: {
          select: {
            blogMarkdown: true,
            xPost: true,
            linkedinPost: true,
            instagramCaption: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.socialAccount.findMany({
      where: { userId: session.sub },
    }),
  ]);

  const connectedPlatforms = accounts.map(
    (account: SocialAccount) => account.platform
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-2xl">
      {/* Back Navigation */}
      <Link
        href="/dashboard/scheduler"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to scheduler
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-coral-soft text-coral">
          <CalendarClock size={21} />
        </div>

        <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
          Schedule a post
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Choose a campaign, select a connected social platform, and set
          the date and time for publishing.
        </p>
      </div>

      {/* Scheduling Form */}
      <div className="min-w-0 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-border pb-4">
          <Sparkles size={17} className="text-coral" />
          <h2 className="text-sm font-semibold text-navy">
            Post scheduling details
          </h2>
        </div>

        <ScheduleForm
          campaigns={campaigns}
          connectedPlatforms={connectedPlatforms}
        />
      </div>

      {/* Helper Note */}
      <p className="mt-4 text-center text-xs leading-relaxed text-muted-light">
        Your post will be published automatically at the scheduled time
        by the publishing worker.
      </p>
    </div>
  );
}
