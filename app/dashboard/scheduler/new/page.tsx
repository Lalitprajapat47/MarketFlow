import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { SocialAccount } from "@prisma/client";
import { ScheduleForm } from "@/components/dashboard/ScheduleForm";

export default async function NewScheduledPostPage() {
  const session = await getSession();

  const [campaigns, accounts] = await Promise.all([
    prisma.campaign.findMany({
      where: { userId: session!.sub, content: { isNot: null } },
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
    prisma.socialAccount.findMany({ where: { userId: session!.sub } }),
  ]);

  const connectedPlatforms = accounts.map((a: SocialAccount) => a.platform);

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard/scheduler"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft size={15} />
        Back to scheduler
      </Link>

      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Schedule a post
      </h1>
      <p className="mb-6 text-sm text-muted">
        Pick a campaign, a connected platform, and when it should go live.
      </p>

      <ScheduleForm campaigns={campaigns} connectedPlatforms={connectedPlatforms} />
    </div>
  );
}
