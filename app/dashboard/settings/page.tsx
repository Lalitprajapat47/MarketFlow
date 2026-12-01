
import { redirect } from "next/navigation";
import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  Settings2,
} from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function SettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
  });

  if (!user) {
    redirect("/login");
  }

  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="mx-auto w-full min-w-0 max-w-2xl">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-coral-soft text-coral">
          <Settings2 size={21} />
        </div>

        <h1 className="font-serif text-2xl font-bold text-navy sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Manage your account information and view your membership details.
        </p>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        <div className="border-b border-border bg-background/60 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <UserRound size={17} className="text-coral" />
            <h2 className="text-sm font-semibold text-navy">
              Profile information
            </h2>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {/* User Identity */}
          <div className="mb-6 flex min-w-0 items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-serif text-2xl font-bold text-white">
              {initial}
            </div>

            <div className="min-w-0">
              <h3 className="break-words text-lg font-semibold text-navy">
                {user.name}
              </h3>

              <p className="break-all text-sm text-muted">
                {user.email}
              </p>

              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-xs font-semibold text-teal">
                <ShieldCheck size={12} />
                Account active
              </span>
            </div>
          </div>

          {/* Account Details */}
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-border p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted">
                <UserRound size={17} />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-medium text-muted">
                  Full name
                </p>
                <p className="break-words text-sm font-semibold text-navy">
                  {user.name}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-border p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted">
                <Mail size={17} />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-medium text-muted">
                  Email address
                </p>
                <p className="break-all text-sm font-semibold text-navy">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-border p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted">
                <CalendarDays size={17} />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-medium text-muted">
                  Member since
                </p>
                <p className="text-sm font-semibold text-navy">
                  {user.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-white p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-teal" />

        <div>
          <p className="text-sm font-semibold text-navy">
            Your account information
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            These details are currently displayed from your MarketFlow AI
            account. Profile editing is not available on this page.
          </p>
        </div>
      </div>
    </div>
  );
}
