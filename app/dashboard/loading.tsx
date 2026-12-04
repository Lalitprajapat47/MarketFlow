export default function DashboardLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading workspace"
      className="w-full min-w-0 animate-pulse space-y-6 pb-10"
    >
      {/* Header Row Skeleton */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-48 rounded-xl bg-navy/10" />
            <div className="h-6 w-24 rounded-full bg-surface-subtle" />
          </div>
          <div className="h-4 w-72 max-w-full rounded-lg bg-surface-subtle" />
        </div>

        <div className="h-10 w-36 rounded-full bg-navy/15" />
      </div>

      {/* 4 Bento KPI Cards Skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {/* Hero Flame Card Skeleton */}
        <div className="rounded-[24px] bg-coral/20 p-5">
          <div className="mb-6 flex items-center justify-between">
            <div className="h-9 w-9 rounded-xl bg-coral/30" />
            <div className="h-5 w-16 rounded-full bg-coral/25" />
          </div>
          <div className="h-3 w-20 rounded bg-coral/30" />
          <div className="mt-2 h-9 w-16 rounded-lg bg-coral/35" />
        </div>

        {/* 3 Light Bento KPI Skeletons */}
        {[0, 1, 2].map((card) => (
          <div key={card} className="bento-card p-5">
            <div className="mb-6 flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-surface-subtle" />
              <div className="h-5 w-14 rounded-full bg-surface-subtle" />
            </div>
            <div className="h-3 w-24 rounded bg-surface-subtle" />
            <div className="mt-2 h-9 w-14 rounded-lg bg-navy/10" />
          </div>
        ))}
      </div>

      {/* 12-Col Main Bento Section Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List / Chart Card */}
        <div className="bento-card space-y-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="space-y-2">
              <div className="h-5 w-40 rounded-lg bg-navy/10" />
              <div className="h-3 w-56 rounded bg-surface-subtle" />
            </div>
            <div className="h-7 w-20 rounded-full bg-surface-subtle" />
          </div>

          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-surface-subtle/50 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-white" />
                <div className="space-y-2">
                  <div className="h-3.5 w-32 rounded bg-navy/10" />
                  <div className="h-2.5 w-20 rounded bg-border/80" />
                </div>
              </div>
              <div className="h-6 w-16 rounded-full bg-white" />
            </div>
          ))}
        </div>

        {/* Right Obsidian Card Skeleton */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="bento-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded bg-navy/10" />
              <div className="h-5 w-10 rounded bg-surface-subtle" />
            </div>
            <div className="h-3 w-full rounded-full bg-surface-subtle" />
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="h-12 rounded-xl bg-surface-subtle" />
              <div className="h-12 rounded-xl bg-surface-subtle" />
              <div className="h-12 rounded-xl bg-surface-subtle" />
            </div>
          </div>

          <div className="flex-1 rounded-[24px] bg-navy-dark p-6">
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 rounded bg-white/15" />
              <div className="h-5 w-14 rounded-full bg-coral/30" />
            </div>
            <div className="mt-6 space-y-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-12 rounded-xl border border-white/10 bg-white/[0.05]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}