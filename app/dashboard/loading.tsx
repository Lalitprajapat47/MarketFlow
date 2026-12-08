export default function DashboardLoading() {
  return (
    <div className="min-h-[75vh] w-full p-6 sm:p-8">
      <style>{`
        @keyframes mf-silk-shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
        .mf-shimmer {
          background: linear-gradient(
            105deg,
            rgba(14, 15, 18, 0.045) 20%,
            rgba(14, 15, 18, 0.09) 40%,
            rgba(14, 15, 18, 0.045) 60%
          );
          background-size: 220% 100%;
          animation: mf-silk-shimmer 1.65s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .mf-shimmer-flame {
          background: linear-gradient(
            105deg,
            rgba(255, 84, 33, 0.08) 20%,
            rgba(255, 84, 33, 0.16) 40%,
            rgba(255, 84, 33, 0.08) 60%
          );
          background-size: 220% 100%;
          animation: mf-silk-shimmer 1.65s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .mf-shimmer-dark {
          background: linear-gradient(
            105deg,
            rgba(255, 255, 255, 0.05) 20%,
            rgba(255, 255, 255, 0.12) 40%,
            rgba(255, 255, 255, 0.05) 60%
          );
          background-size: 220% 100%;
          animation: mf-silk-shimmer 1.65s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      {/* Top Page Title + Primary Action Pill */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="mf-shimmer h-7 w-44 rounded-lg" />
          <div className="mf-shimmer h-3.5 w-72 max-w-full rounded-md" />
        </div>
        <div className="mf-shimmer h-10 w-36 rounded-full" />
      </div>

      {/* Top 4 KPI / Summary Cards (1st card subtle flame tint) */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[22px] border border-[#ff5421]/15 bg-[#ff5421]/[0.04] p-5">
          <div className="flex items-center justify-between">
            <div className="mf-shimmer-flame h-9 w-9 rounded-xl" />
            <div className="mf-shimmer-flame h-5 w-14 rounded-full" />
          </div>
          <div className="mt-6 space-y-2">
            <div className="mf-shimmer-flame h-3 w-20 rounded" />
            <div className="mf-shimmer-flame h-7 w-14 rounded-lg" />
          </div>
        </div>

        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-[22px] border border-black/[0.06] bg-white p-5 shadow-[0_4px_16px_rgba(14,15,18,0.02)]"
          >
            <div className="flex items-center justify-between">
              <div className="mf-shimmer h-9 w-9 rounded-xl" />
              <div className="mf-shimmer h-5 w-14 rounded-full" />
            </div>
            <div className="mt-6 space-y-2">
              <div className="mf-shimmer h-3 w-24 rounded" />
              <div className="mf-shimmer h-7 w-16 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Split (Left Light Panel + Right Dark Studio Card) */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-[24px] border border-black/[0.06] bg-white p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div className="mf-shimmer h-5 w-40 rounded-md" />
            <div className="mf-shimmer h-6 w-20 rounded-full" />
          </div>

          <div className="mt-6 space-y-3.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="flex items-center gap-3.5 rounded-2xl border border-black/[0.04] p-3.5"
              >
                <div className="mf-shimmer h-11 w-11 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="mf-shimmer h-4 w-2/5 rounded" />
                  <div className="mf-shimmer h-3 w-3/5 rounded" />
                </div>
                <div className="mf-shimmer h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] bg-[#0A0B0F] p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="mf-shimmer-dark h-4 w-28 rounded" />
            <div className="mf-shimmer-dark h-5 w-14 rounded-full" />
          </div>

          <div className="mt-6 space-y-3">
            <div className="mf-shimmer-dark h-12 w-full rounded-xl" />
            <div className="mf-shimmer-dark h-12 w-full rounded-xl" />
            <div className="mf-shimmer-dark h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}