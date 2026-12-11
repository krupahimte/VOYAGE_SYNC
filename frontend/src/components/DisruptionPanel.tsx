import { LoaderCircle, Zap } from "lucide-react";
import { replanSentence } from "../lib/humanize";
import { STRATEGIES, strategyInfo } from "../lib/strategies";
import type { DisruptionPreset, DisruptionResult, Strategy } from "../types/live";

const GROUPS = [
  { label: "Flights", types: ["FLIGHT_DELAY", "FLIGHT_CANCELLATION"] },
  { label: "Stay", types: ["HOTEL_OVERBOOKED"] },
  { label: "Weather", types: ["WEATHER_STORM"] },
  { label: "Prices", types: ["PRICE_SPIKE"] },
];

/** "Simulate disruption": preset scenarios from the Disruption Simulator. */
export default function DisruptionPanel({
  presets,
  strategy,
  onStrategy,
  compare,
  onCompare,
  busy,
  onSimulate,
  result,
  humanize,
}: {
  presets: DisruptionPreset[];
  strategy: Strategy;
  onStrategy: (s: Strategy) => void;
  compare: boolean;
  onCompare: (v: boolean) => void;
  busy: string | null;
  onSimulate: (scenario: string) => void;
  result: DisruptionResult | null;
  humanize: (text: string) => string;
}) {
  return (
    <section className="panel panel-wash-wine" aria-labelledby="disrupt-heading">
      <div className="flex items-center gap-3 mb-2">
        <span className="panel-icon" style={{ background: "var(--vs-wine)", color: "#fff" }} aria-hidden="true">
          <Zap size={17} strokeWidth={2.25} />
        </span>
        <h3 id="disrupt-heading" className="panel-title">Simulate disruption</h3>
      </div>
      <p className="meta mb-6">Inject a scripted event. Only tasks whose contracts break are regenerated.</p>

      <p className="form-label" id="strategy-label">Re-planning strategy</p>
      <div className="segmented" role="radiogroup" aria-labelledby="strategy-label">
        {STRATEGIES.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={strategy === s.value}
            className={`seg-option ${strategy === s.value ? "active" : ""}`}
            onClick={() => onStrategy(s.value)}
            aria-label={s.full}
            title={s.full}
          >
            <span className="block font-bold leading-tight">{s.code}</span>
            <span className="block text-xs leading-tight">{s.name}</span>
          </button>
        ))}
      </div>
      <p className="text-sm mt-3 mb-4" style={{ color: "var(--vs-slate)" }} aria-live="polite">
        <strong className="font-semibold" style={{ color: "var(--vs-charcoal)" }}>{strategyInfo(strategy)?.full}.</strong>{" "}
        {strategyInfo(strategy)?.definition}
      </p>

      <label className="flex items-start gap-2.5 text-[0.9375rem] mb-6 cursor-pointer" style={{ color: "var(--vs-charcoal)" }}>
        <input type="checkbox" className="mt-0.5 shrink-0" checked={compare} onChange={(e) => onCompare(e.target.checked)} />
        Measure against the oracle and the B1 full-replan baseline
      </label>

      <div className="space-y-4" aria-label="Disruption scenarios">
        {[...GROUPS, { label: "Other", types: [] as string[] }].map((g) => {
          const known = GROUPS.flatMap((x) => x.types);
          const items = presets.filter((p) => (g.label === "Other" ? !known.includes(p.type) : g.types.includes(p.type)));
          if (!items.length) return null;
          return (
            <div key={g.label}>
              <p className="text-sm font-semibold mb-2" style={{ color: "var(--vs-charcoal)" }}>{g.label}</p>
              <div className="flex flex-wrap gap-2">
                {items.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className="chip"
                    style={{
                      background: busy === p.name ? "var(--vs-mist)" : undefined,
                      opacity: busy !== null && busy !== p.name ? 0.5 : 1,
                      whiteSpace: "normal",
                      textAlign: "left",
                    }}
                    disabled={busy !== null}
                    aria-busy={busy === p.name}
                    onClick={() => onSimulate(p.name)}
                    title={`${p.type} → ${p.target_node}`}
                  >
                    {busy === p.name && <LoaderCircle size={15} className="animate-spin shrink-0" aria-hidden="true" />}
                    {p.description}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {result && (
        <div
          className="px-4 py-3.5 mt-5 text-[0.9375rem]"
          style={{
            borderRadius: "var(--radius-card)",
            background:
              result.status === "replanned" ? "var(--vs-mist)" : result.status === "conflict" ? "var(--vs-red-wash)" : "var(--vs-fog)",
            color:
              result.status === "replanned" ? "var(--vs-forest)" : result.status === "conflict" ? "var(--vs-red)" : "var(--vs-charcoal)",
          }}
          role="status"
          aria-live="polite"
        >
          <p className="font-semibold">
            {result.status === "replanned"
              ? "Re-planned"
              : result.status === "conflict"
                ? "Conflict"
                : result.status === "no_effect"
                  ? "No effect"
                  : "Ignored"}{" "}
            · {replanSentence(humanize(result.message))}
          </p>
          {result.status === "conflict" && (
            <p className="mt-1 text-sm" style={{ color: "var(--vs-charcoal)" }}>
              No repair meets every hard constraint, so your plan was left unchanged. Review the best available plan under
              Approvals: accept it, or reject it to keep the current plan.
            </p>
          )}
          {result.status === "replanned" && (
            <p className="mt-1 text-sm tabular">
              Stale: {result.stale.map(humanize).join(", ") || "none"} · {result.regenerated.length} regenerated ·{" "}
              {result.contracts_holding}/{result.contracts_total} contracts hold · {Math.round(result.latency_ms)} ms
            </p>
          )}
        </div>
      )}
    </section>
  );
}
