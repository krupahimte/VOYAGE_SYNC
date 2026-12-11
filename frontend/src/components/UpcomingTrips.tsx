import { CalendarX } from "lucide-react";

interface UpcomingTripsProps {
  submitted: boolean;
  destination?: string;
  dates?: string;
}

/** Sidebar: the trip being planned, or an empty state. */
export default function UpcomingTrips({ submitted, destination, dates }: UpcomingTripsProps) {
  return (
    <div aria-labelledby="upcoming-trips-heading">
      <div className="flex items-center justify-between mb-4">
        <h2 id="upcoming-trips-heading" className="text-base font-bold" style={{ color: "var(--vs-forest)" }}>
          Upcoming trips
        </h2>
        <span className="tag tag-cobalt tabular">{submitted ? "1" : "0"}</span>
      </div>

      {submitted && destination ? (
        <div className="py-4" style={{ borderTop: "1px solid rgba(14,15,12,0.12)", borderBottom: "1px solid rgba(14,15,12,0.12)" }} role="status" aria-live="polite">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-lg font-black tracking-[-0.02em] truncate" style={{ color: "var(--vs-forest)" }}>
                {destination}
              </p>
              <p className="text-sm mt-0.5 tabular whitespace-nowrap" style={{ color: "var(--vs-charcoal)" }}>
                {dates ?? "Dates to be confirmed"}
              </p>
            </div>
            <span className="tag shrink-0" style={{ background: "var(--vs-paper)" }}>Planned</span>
          </div>
          <p className="text-sm mt-3" style={{ color: "var(--vs-charcoal)" }}>
            Bookings, changes and payments always ask for your approval first.
          </p>
        </div>
      ) : (
        <div className="p-5 flex flex-col items-center text-center" style={{ background: "var(--vs-paper)", borderRadius: "var(--radius-card)", boxShadow: "var(--shadow-ring)" }}>
          <span className="panel-icon mb-2.5" style={{ background: "var(--vs-cobalt-wash)", color: "var(--vs-cobalt)" }} aria-hidden="true"><CalendarX size={18} strokeWidth={2} /></span>
          <p className="font-semibold" style={{ color: "var(--vs-forest)" }}>No trips yet</p>
          <p className="text-sm mt-0.5" style={{ color: "var(--vs-charcoal)" }}>Create your first trip to see it here.</p>
        </div>
      )}
    </div>
  );
}
