import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function SettingsPage() {
  const session = await getSession();
  const user = await prisma.user.findUnique({ where: { id: session!.sub } });

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Settings
      </h1>
      <p className="mb-8 text-sm text-muted">
        Your account details.
      </p>

      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-navy font-serif text-xl font-bold text-white">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-navy">{user?.name}</p>
            <p className="text-sm text-muted">{user?.email}</p>
          </div>
        </div>
        <div className="border-t border-border pt-4 text-sm text-muted">
          Member since{" "}
          {user?.createdAt.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>
    </div>
  );
}
