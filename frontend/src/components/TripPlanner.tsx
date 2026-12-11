import { useEffect, useState } from "react";
import TripGoalForm from "./TripGoalForm";
import type { PlanStatus } from "./TripGoalForm";
import AdaptivePlanPreview from "./AdaptivePlanPreview";
import UpcomingTrips from "./UpcomingTrips";
import TripWorkspace from "./TripWorkspace";
import HeroGlobe from "./HeroGlobe";
import type { TripFormValues, TripItinerary } from "../types/trip";
import { createTrip, getItinerary } from "../lib/tripsApi";

const LAST_TRIP_KEY = "voyagesync:lastTrip";

interface SavedTrip {
  tripId: string;
  destination: string;
  dates: string;
}

function readSavedTrip(): SavedTrip | null {
  try {
    const raw = localStorage.getItem(LAST_TRIP_KEY);
    return raw ? (JSON.parse(raw) as SavedTrip) : null;
  } catch {
    return null;
  }
}

function saveTrip(trip: SavedTrip | null) {
  try {
    if (trip) localStorage.setItem(LAST_TRIP_KEY, JSON.stringify(trip));
    else localStorage.removeItem(LAST_TRIP_KEY);
  } catch {
    /* storage unavailable: the trip simply isn't restored after a reload */
  }
}

/**
 * The single page, in demo order:
 *   1. Forest band: the promise, the measured proof, and the trip form.
 *   2. Your plan: itinerary (or the how-it-works illustration) + trips sidebar.
 *   3. Live plan on a fog band: graph, disruptions, metrics, approvals, Risk Gate log.
 */
export default function TripPlanner({
  engineMode,
  onEngineReachable,
}: {
  engineMode: string | null;
  onEngineReachable: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [lastValues, setLastValues] = useState<TripFormValues | null>(null);
  const [status, setStatus] = useState<PlanStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [itinerary, setItinerary] = useState<TripItinerary | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const [savedTrip, setSavedTrip] = useState<SavedTrip | null>(null);

  // Restore the last trip after a page reload (the backend keeps the graph).
  useEffect(() => {
    const saved = readSavedTrip();
    if (!saved) return;
    getItinerary(saved.tripId)
      .then((plan) => {
        setItinerary(plan);
        setTripId(saved.tripId);
        setSavedTrip(saved);
        setSubmitted(true);
      })
      .catch(() => saveTrip(null));
  }, []);

  async function handleSubmit(values: TripFormValues) {
    setLastValues(values);
    setStatus("loading");
    setStatusMessage("");
    try {
      const created = await createTrip(values);
      const plan = await getItinerary(created.trip_id);
      setItinerary(plan);
      setTripId(created.trip_id);
      const saved = {
        tripId: created.trip_id,
        destination: values.destination,
        dates: `${values.departureDate} – ${values.returnDate}`,
      };
      saveTrip(saved);
      setSavedTrip(saved);
      setSubmitted(true);
      onEngineReachable();
      setStatus("success");
      const source = created.decomposition.source === "llm" ? "" : " (template fallback)";
      setStatusMessage(
        `Plan ready${source}: ${created.nodes.length} tasks, ` +
          `${created.contracts_holding}/${created.contracts_total} constraints satisfied. ` +
          "Bookings are waiting for your approval below.",
      );
      setTimeout(() => document.getElementById("live-plan")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (err) {
      setStatus("error");
      setStatusMessage(
        err instanceof TypeError
          ? "Could not reach the planning engine. Is the backend running on port 8000?"
          : `Planning failed: ${(err as Error).message}`,
      );
    }
  }

  const online = engineMode !== null;

  return (
    <>
      {/* ── 1. Cobalt band: promise, proof, form ─────────────────────── */}
      <section
        id="plan"
        aria-labelledby="hero-heading"
        className="on-dark relative overflow-hidden"
        style={{ backgroundColor: "var(--vs-cobalt)" }}
      >
        <HeroGlobe className="hero-globe" />
        <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-14 lg:pb-24 grid grid-cols-[minmax(0,1fr)] gap-12 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,540px)] items-start">
          <div className="lg:sticky lg:top-28 rise">
            <h1
              id="hero-heading"
              className="display hero-echo"
              style={{ fontSize: "clamp(3.25rem, 7.2vw, 5.75rem)" }}
            >
              <span className="hero-echo-face">Only what breaks gets replanned.</span>
              <span className="hero-echo-shadow" aria-hidden="true">Only what breaks gets replanned.</span>
            </h1>
            <p className="lede mt-7 max-w-[34rem]" style={{ color: "var(--vs-on-dark)" }}>
              VoyageSync builds your trip as a graph of dependent tasks. When a flight is delayed or a venue
              closes, only the tasks whose constraints actually break are regenerated, and nothing is booked
              until you say yes.
            </p>

          </div>

          <div className="panel rise min-w-0 w-full" style={{ padding: "clamp(1.5rem, 3vw, 2.25rem)", boxShadow: "var(--shadow-lift)", animationDelay: "120ms" }}>
            <h2 className="text-[1.75rem] font-black tracking-[-0.03em] mb-1">Plan a trip</h2>
            <p className="meta mb-6">Tell us the goal. The orchestrator turns it into a task graph.</p>
            <TripGoalForm onSubmit={handleSubmit} status={status} statusMessage={statusMessage} engineMode={engineMode} />
          </div>
        </div>
      </section>

      {/* ── 2. Your plan ─────────────────────────────────────────────── */}
      <section id="planning" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
          <div className="min-w-0">
            <AdaptivePlanPreview itinerary={itinerary} />
          </div>

          <aside id="trips" className="panel-fog lg:sticky lg:top-24" aria-label="Trips and system status">
            <UpcomingTrips
              submitted={submitted}
              destination={lastValues?.destination ?? savedTrip?.destination}
              dates={lastValues ? `${lastValues.departureDate} – ${lastValues.returnDate}` : savedTrip?.dates}
            />

            <hr className="divider my-6" style={{ borderColor: "rgba(14,15,12,0.1)" }} />

            <h2 className="text-base font-bold mb-3" style={{ color: "var(--vs-forest)" }}>System status</h2>
            <ul className="space-y-2.5" role="list">
              <StatusRow label="Health endpoint" online={online} />
              <StatusRow label="Planning engine" online={online} />
              <StatusRow label="Flight agents" online={online} />
              <StatusRow label="Hotel agents" online={online} />
              <StatusRow label="Orchestrator" online={online} />
            </ul>
            <p className="text-sm mt-4" style={{ color: "var(--vs-charcoal)" }}>
              {online
                ? engineMode === "mock"
                  ? "Mock mode: agents use recorded API responses and deterministic sample data."
                  : "Live mode: agents without API keys fall back to mock data."
                : "Start the backend to enable planning."}
            </p>
          </aside>
        </div>
      </section>

      {/* ── 3. Live plan ─────────────────────────────────────────────── */}
      {tripId && (
        <div style={{ background: "linear-gradient(180deg, var(--vs-cobalt-wash), var(--vs-fog-soft) 40%)" }}>
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
            <TripWorkspace key={tripId} tripId={tripId} onItinerary={setItinerary} />
          </div>
        </div>
      )}
    </>
  );
}

function StatusRow({ label, online }: { label: string; online: boolean }) {
  return (
    <li className="flex items-center justify-between text-[0.9375rem]">
      <span style={{ color: "var(--vs-charcoal)" }}>{label}</span>
      <span className="flex items-center gap-2 font-semibold" style={{ color: online ? "var(--vs-forest)" : "var(--vs-slate)" }}>
        <span
          className="inline-block w-2 h-2 rounded-full"
          style={{ backgroundColor: online ? "var(--vs-spruce)" : "var(--vs-pebble)" }}
          aria-hidden="true"
        />
        {online ? "Online" : "Offline"}
      </span>
    </li>
  );
}
