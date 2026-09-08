import { CalendarClock } from "lucide-react";

export default function SchedulerPage() {
  return (
    <div>
      <h1 className="mb-1 font-serif text-2xl font-bold text-navy">
        Scheduler
      </h1>
      <p className="mb-8 text-sm text-muted">
        Queue generated content to publish automatically at a chosen time.
      </p>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white py-20 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-soft text-teal">
          <CalendarClock size={22} />
        </div>
        <p className="mb-1 font-medium text-navy">Coming in Phase 5</p>
        <p className="max-w-sm text-sm text-muted">
          Once the Redis + BullMQ job queue is wired up, scheduled posts for
          LinkedIn, X and WordPress will appear here.
        </p>
      </div>
    </div>
  );
}
