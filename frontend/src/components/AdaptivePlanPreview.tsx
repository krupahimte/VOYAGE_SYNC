import { ArrowRight, Bus, Calendar, CircleCheck, Plane, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import ItineraryPreview from "./ItineraryPreview";
import type { TripItinerary } from "../types/trip";
import { STATUS, type StatusKey } from "../lib/status";

/**
 * Before a trip exists: a worked example of partial replanning, drawn with the
 * same node vocabulary as the live graph. After POST /trips: the itinerary.
 */
export default function AdaptivePlanPreview({ itinerary }: { itinerary?: TripItinerary | null }) {
  if (itinerary) {
    return (
      <section aria-labelledby="itinerary-heading">
        <h2 id="itinerary-heading" className="section-title">Your plan</h2>
        <p className="mt-4 text-[1.5rem] font-bold tracking-[-0.02em]" style={{ color: "var(--vs-forest)" }}>
          {itinerary.departure_city} <span aria-label="to" style={{ color: "var(--vs-cobalt)" }}>→</span> {itinerary.destination}
        </p>
        <p className="lede mt-1">
          {itinerary.departure_date} – {itinerary.return_date} · {itinerary.travelers} traveller
          {itinerary.travelers === 1 ? "" : "s"}
        </p>
        <div className="mt-10">
          <ItineraryPreview itinerary={itinerary} />
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="usp-heading">
      <h2 id="usp-heading" className="section-title">Repair, don’t redo.</h2>
      <p className="lede mt-5 max-w-[38rem]">
        Every task in your trip is a node, and every arrow carries a contract it must keep. When a
        disruption hits, only the branch whose contract breaks is regenerated. The rest of your plan
        stays exactly as you approved it.
      </p>

      <div className="mt-10 p-5 sm:p-7 graph-paper" style={{ borderRadius: "var(--radius-large)", boxShadow: "var(--shadow-ring)" }}>
        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          <ExampleNode icon={<Plane size={15} strokeWidth={2} />} label="Outbound flight" sub="LHR → NRT · +3 h" status="disrupted" />
          <Arrow broken />
          <ExampleNode icon={<Bus size={15} strokeWidth={2} />} label="Airport transfer" sub="pickup 19:30" status="regenerated" />
          <Arrow />
          <ExampleNode icon={<Calendar size={15} strokeWidth={2} />} label="Day 1 plan" sub="Senso-ji · Asakusa" status="done" />
        </div>

        <ol className="mt-6 grid gap-3 sm:grid-cols-2" role="list">
          <li className="flex gap-3 items-start p-4 panel-wash-wine" style={{ borderRadius: "var(--radius-card)", boxShadow: "var(--shadow-ring)" }}>
            <TriangleAlert size={18} strokeWidth={2} style={{ color: "var(--vs-red)", flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <div>
              <p className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>Flight delayed by 3 hours</p>
              <p className="text-[0.9375rem] mt-0.5" style={{ color: "var(--vs-charcoal)" }}>
                The contract “pickup ≥ arrival + buffer” breaks, so only the transfer is regenerated.
              </p>
            </div>
          </li>
          <li className="flex gap-3 items-start p-4 panel-wash-mist" style={{ borderRadius: "var(--radius-card)", boxShadow: "var(--shadow-ring)" }}>
            <CircleCheck size={18} strokeWidth={2} style={{ color: "var(--vs-forest)", flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <div>
              <p className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>Everything else untouched</p>
              <p className="text-[0.9375rem] mt-0.5" style={{ color: "var(--vs-charcoal)" }}>
                Day plans, the hotel and its booking keep their contracts, so nothing else is redone.
              </p>
            </div>
          </li>
        </ol>
      </div>
      <p className="text-sm mt-3" style={{ color: "var(--vs-slate)" }}>
        Example. Create a trip above to see your own graph.
      </p>
    </section>
  );
}

function ExampleNode({ icon, label, sub, status }: { icon: ReactNode; label: string; sub: string; status: StatusKey }) {
  const s = STATUS[status];
  return (
    <div
      className="flex-1 min-w-0 p-3.5"
      style={{ borderRadius: "var(--radius-card)", background: s.bg, border: `1.5px ${s.dashed ? "dashed" : "solid"} ${s.border}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span style={{ color: s.fg }} aria-hidden="true">{icon}</span>
        <span className="tag" style={{ background: s.tagBg, color: s.tagFg }}>{s.label}</span>
      </div>
      <p className="font-semibold mt-2.5" style={{ color: "var(--vs-obsidian)" }}>{label}</p>
      <p className="text-sm" style={{ color: status === "regenerated" ? "var(--vs-forest)" : "var(--vs-slate)" }}>{sub}</p>
    </div>
  );
}

function Arrow({ broken }: { broken?: boolean }) {
  return (
    <div className="flex items-center justify-center shrink-0 py-1 sm:py-0 sm:px-1" aria-hidden="true">
      <ArrowRight
        size={18}
        strokeWidth={2}
        className="rotate-90 sm:rotate-0"
        style={{ color: broken ? "var(--vs-red)" : "var(--vs-pebble)" }}
      />
    </div>
  );
}
