import { Plug } from "lucide-react";

const platforms = [
  { name: "LinkedIn", color: "bg-navy" },
  { name: "X", color: "bg-navy-dark" },
  { name: "WordPress", color: "bg-teal" },
];

export default function IntegrationsPage() {
  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Integrations
      </h1>
      <p className="mb-8 text-sm text-muted">
        Connect the platforms MarketFlow AI will publish to on your behalf.
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        {platforms.map((p) => (
          <div
            key={p.name}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-full ${p.color} text-white`}
            >
              <Plug size={17} />
            </div>
            <h3 className="mb-1 font-semibold text-navy">{p.name}</h3>
            <p className="mb-4 text-sm text-muted">Not connected</p>
            <button
              disabled
              className="w-full cursor-not-allowed rounded-lg border border-border py-2 text-sm font-medium text-muted-light"
            >
              Connect (Phase 6)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
