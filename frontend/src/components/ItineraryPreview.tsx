import { Plane, Bus, Hotel, Wallet, CloudSun, Trees } from "lucide-react";
import type { ReactNode } from "react";
import type { TripItinerary } from "../types/trip";

/** The generated itinerary: getting there, stay, day by day, budget. */
export default function ItineraryPreview({ itinerary }: { itinerary: TripItinerary }) {
  const { currency } = itinerary;
  const money = (n: unknown) =>
    typeof n === "number"
      ? n.toLocaleString(undefined, { style: "currency", currency, maximumFractionDigits: 0 })
      : "—";
  const time = (iso: unknown) => (typeof iso === "string" ? iso.slice(11, 16) : "—");
  const budget = itinerary.budget;

  return (
    <div className="space-y-10">
      {budget && (
        <div
          className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 p-6"
          style={{
            borderRadius: "var(--radius-large)",
            background: budget.within_budget
              ? "linear-gradient(120deg, var(--vs-mist), #fff 70%)"
              : "linear-gradient(120deg, var(--vs-ochre-wash), #fff 70%)",
            boxShadow: "var(--shadow-ring)",
          }}
          role="note"
        >
          <div className="flex items-center gap-3 shrink-0">
            <span
              className="inline-flex items-center justify-center w-11 h-11 rounded-full"
              style={{ background: budget.within_budget ? "var(--vs-forest)" : "var(--vs-ochre)", color: budget.within_budget ? "var(--vs-lime)" : "#fff" }}
              aria-hidden="true"
            >
              <Wallet size={20} strokeWidth={2} />
            </span>
            <p className="text-[1.75rem] font-black tracking-[-0.03em] tabular leading-none" style={{ color: "var(--vs-forest)" }}>
              {money(budget.total_cost)}
              <span className="text-base font-semibold tracking-normal" style={{ color: "var(--vs-charcoal)" }}> of {money(budget.budget_limit)}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="font-semibold" style={{ color: budget.within_budget ? "var(--vs-forest)" : "var(--vs-ochre)" }}>
              {budget.within_budget ? "Within budget" : "Over budget"}
            </p>
            <p className="text-[0.9375rem]" style={{ color: "var(--vs-charcoal)" }}>{String(budget.explanation ?? "")}</p>
          </div>
        </div>
      )}

      <Group title="Getting there">
        <div className="grid gap-3 sm:grid-cols-2">
          {itinerary.flights.map((f) => (
            <ItemCard
              key={f.node_id}
              icon={<Plane size={17} strokeWidth={2} />}
              tone="cobalt"
              title={`${f.origin} → ${f.destination}`}
              lines={[
                `${f.airline} ${f.flight_number} · ${f.departure_date}`,
                `Departs ${time(f.departure_time)} · arrives ${time(f.arrival_time)}`,
              ]}
              aside={money(f.cost)}
              badge={bookingBadge(f)}
            />
          ))}
          {itinerary.transfers.map((t) => (
            <ItemCard
              key={t.node_id}
              icon={<Bus size={17} strokeWidth={2} />}
              tone="mist"
              title={t.direction === "departure" ? "Transfer to airport" : "Airport transfer"}
              lines={[
                `${t.pickup_location} → ${t.dropoff_location}`,
                `Pickup ${time(t.pickup_time)} · ${t.duration_minutes} min`,
              ]}
              aside={money(t.cost)}
            />
          ))}
        </div>
      </Group>

      {itinerary.stay && (
        <Group title="Stay">
          <ItemCard
            icon={<Hotel size={17} strokeWidth={2} />}
            tone="wine"
            title={String(itinerary.stay.hotel_name)}
            lines={[
              `${itinerary.stay.check_in} → ${itinerary.stay.check_out} · ${itinerary.stay.nights} nights`,
              `${itinerary.stay.room_type} · check-in from ${time(itinerary.stay.checkin_time)}`,
              ...(itinerary.stay.address ? [String(itinerary.stay.address)] : []),
            ]}
            aside={money(itinerary.stay.cost)}
            badge={bookingBadge(itinerary.stay)}
          />
        </Group>
      )}

      <Group title="Day by day">
        <ol className="space-y-3" role="list">
          {itinerary.days.map((d) => (
            <li key={d.day} className="day-card">
              <div className="head">
                <span className="num">Day {d.day}</span>
                <span className="theme">{d.theme}</span>
                <span className="meta-row">
                  <span className="tabular">{d.date}</span>
                  {d.weather?.condition && (
                    <span className="pill">
                      <CloudSun size={12} strokeWidth={2} aria-hidden="true" />
                      {d.weather.condition.replace("_", " ")}
                      {typeof d.weather.temperature_high_c === "number" && ` · ${d.weather.temperature_high_c}°C`}
                    </span>
                  )}
                </span>
              </div>
              {d.activities.length === 0 ? <p className="text-[0.9375rem]" style={{ color: "var(--vs-slate)" }}>No activities scheduled.</p> : (
                <ul role="list">
                  {d.activities.map((a) => (
                    <li key={a.start} className={`act ${(parseInt(a.time, 10) < 12 ? "am" : parseInt(a.time, 10) < 17 ? "pm" : "eve")}`}>
                      <span className="time tabular">{a.time}</span>
                      <span className="min-w-0 flex-1">{a.name}{a.description && !a.description.includes(a.name) && (<span className="block text-sm" style={{ color: "var(--vs-slate)" }}>{a.description}</span>)}</span>
                      {a.outdoor && <Trees size={14} strokeWidth={2} aria-label="Outdoor" className="mt-1 shrink-0" style={{ color: "var(--vs-spruce)" }} />}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Group>

      <p className="text-sm" style={{ color: "var(--vs-slate)" }}>
        Data: {dataSources(itinerary)}
      </p>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="panel-title mb-4 flex items-center gap-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function dataSources(it: TripItinerary): string {
  const label = (s: unknown) =>
    String(s ?? "unknown")
      .replace("recorded:", "recorded ")
      .replace("open-meteo-archive-proxy", "Open-Meteo (same dates last year)")
      .replace("open-meteo-archive", "Open-Meteo archive")
      .replace("open-meteo-forecast", "Open-Meteo forecast")
      .replace("duffel-test", "Duffel test mode")
      .replace("synthetic", "mock");
  const parts = [
    `flights ${label(it.flights[0]?.source)}`,
    `hotel ${label(it.stay?.source)}`,
    `weather ${label(it.days[0]?.weather?.source)}`,
    `routes ${label(it.transfers[0]?.source)}`,
  ];
  if (it.budget?.fx_source) parts.push(`FX ${label(it.budget.fx_source)} (${it.budget.fx_date})`);
  return parts.join(" · ");
}

/** Risk Gate state of a bookable item (flight or stay). */
function bookingBadge(item: Record<string, any>): { label: string; tone: keyof typeof BADGE_CLASS } | undefined {
  const delayed = item.status === "delayed" ? ` · delayed ${Math.round(item.delay_minutes / 6) / 10} h` : "";
  switch (item.booking_status) {
    case "awaiting_approval":
      return { label: `Awaiting approval${delayed}`, tone: "pending" };
    case "booked":
      return { label: `Booked · ${item.booking_ref}${delayed}`, tone: delayed ? "delayed" : "ok" };
    case "rejected":
      return { label: "Not booked", tone: "muted" };
    default:
      return item.status === "delayed" ? { label: `Delayed ${Math.round(item.delay_minutes / 6) / 10} h`, tone: "delayed" } : undefined;
  }
}

const BADGE_CLASS = { pending: "tag-blue", delayed: "tag-red", ok: "", muted: "tag-fog" } as const;

const TONE = {
  cobalt: { bg: "var(--vs-cobalt-wash)", fg: "var(--vs-cobalt)", wash: "panel-wash-cobalt" },
  mist: { bg: "var(--vs-mist)", fg: "var(--vs-forest)", wash: "panel-wash-mist" },
  wine: { bg: "var(--vs-wine-wash)", fg: "var(--vs-wine)", wash: "panel-wash-wine" },
} as const;

function ItemCard({
  icon,
  tone,
  title,
  lines,
  aside,
  badge,
}: {
  icon: ReactNode;
  tone: keyof typeof TONE;
  title: string;
  lines: string[];
  aside: string;
  badge?: { label: string; tone: keyof typeof BADGE_CLASS };
}) {
  return (
    <div className={`card p-4 flex gap-3.5 items-start ${TONE[tone].wash}`}>
      <span
        className="panel-icon"
        style={{ background: TONE[tone].bg, color: TONE[tone].fg }}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>{title}</p>
          <span className="font-bold tabular shrink-0" style={{ color: "var(--vs-forest)" }}>{aside}</span>
        </div>
        {lines.map((l) => (
          <p key={l} className="text-sm mt-0.5" style={{ color: "var(--vs-slate)" }}>{l}</p>
        ))}
        {badge && <span className={`tag ${BADGE_CLASS[badge.tone]} mt-2.5`}>{badge.label}</span>}
      </div>
    </div>
  );
}
