import { BarChart3 } from "lucide-react";
import type { ReplanMetrics, Strategy } from "../types/live";
import { strategyInfo } from "../lib/strategies";

const pct = (n: number) => `${Math.round(n * 100)}%`;

type Bench = {
  caption: string;
  source: string;
  columns: Array<{ strategy: Strategy; label: string }>;
  /** `best` is the column index of the best value in the row (bold). */
  rows: Array<{ label: string; values: string[]; best?: number }>;
};

/** v2 operational metrics, 160 scenarios, drift on (paper Table II). */
const V2: Bench = {
  caption: "Operational metrics, 160 scenarios, drift on",
  source: "E1 against the two baselines.",
  columns: [
    { strategy: "contract", label: "E1 contract-based dependency" },
    { strategy: "naive", label: "B2 naive" },
    { strategy: "full", label: "B1 full" },
  ],
  rows: [
    { label: "Plan-valid runs (%)", values: ["93.8", "93.8", "93.8"] },
    { label: "Contract satisfaction (%)", values: ["99.8", "99.8", "99.8"] },
    { label: "User-requirement satisf. (%)", values: ["88.9", "89.7", "89.4"], best: 1 },
    { label: "Requirement regression (%)", values: ["5.0", "4.4", "5.0"], best: 1 },
    { label: "Travel cost change (% budget)", values: ["3.07", "2.46", "3.02"], best: 1 },
    { label: "API calls / replan", values: ["1.64", "5.69", "14.26"], best: 0 },
    { label: "Task preservation, unaffected (%)", values: ["99.95", "78.05", "59.87"], best: 0 },
    { label: "Replanning scope (%)", values: ["15.3", "41.0", "94.5"], best: 0 },
    { label: "Strict recovery (%)", values: ["88.8", "89.4", "88.8"], best: 1 },
  ],
};

/** v3 repair search, held-out benchmark, 760 scenarios, drift on (paper Tables III-A to III-C). */
const V3: Bench = {
  caption: "Repair search, 760 held-out scenarios, drift on",
  source: "E2 against E1; the baselines were not run in this stage.",
  columns: [
    { strategy: "contract", label: "E1 contract-based dependency" },
    { strategy: "beam", label: "E2 contract-based + beam" },
  ],
  rows: [
    { label: "Feasible, all 7 hard constraints (%)", values: ["94.7", "94.7"] },
    { label: "Silent failures (%)", values: ["5.3", "0"], best: 1 },
    { label: "Conflicts reported (%)", values: ["0", "5.3"] },
    { label: "Fitness (higher is better)", values: ["−0.336", "−0.316"], best: 1 },
    { label: "Cost change / budget", values: ["0.103", "0.080"], best: 1 },
    { label: "Tasks regenerated", values: ["3.35", "3.11"], best: 1 },
    { label: "Matches the exhaustive optimum (%)", values: ["64.4", "92.2"], best: 1 },
    { label: "API calls / replan", values: ["2.39", "11.83"], best: 0 },
  ],
};

/** Benchmark results for the selected strategy, plus this replan's live comparison with B1 when measuring is on. */
export default function MetricsPanel({
  metrics,
  strategy,
  humanize,
}: {
  metrics: ReplanMetrics | null;
  strategy: Strategy;
  humanize: (text: string) => string;
}) {
  const bench = strategy === "beam" ? V3 : V2;
  const selected = bench.columns.findIndex((c) => c.strategy === strategy);
  const runCode = metrics ? strategyInfo(metrics.replan.strategy)?.code ?? metrics.replan.strategy : "";

  return (
    <section className="panel panel-wash-cobalt" aria-labelledby="metrics-heading">
      <div className="flex items-center gap-3 mb-2">
        <span className="panel-icon" style={{ background: "var(--vs-cobalt)", color: "#fff" }} aria-hidden="true">
          <BarChart3 size={17} strokeWidth={2.25} />
        </span>
        <h3 id="metrics-heading" className="panel-title">Replan metrics</h3>
      </div>
      {!metrics ? (
        <p className="meta mt-1 mb-5">
          Simulate a disruption with measuring switched on to compare this replan with a full replan (B1).
        </p>
      ) : (
        <>
          <p className="meta mb-5">
            Tasks the oracle says were truly affected ({metrics.oracle.affected.length}): {metrics.oracle.affected.map(humanize).join(", ") || "none"}
          </p>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Versus label="tasks regenerated" code={runCode} ours={String(metrics.replan.regenerated_count)} base={String(metrics.b1.regenerated_count)} />
            <Versus label="plan unchanged" code={runCode} ours={pct(metrics.replan.stability)} base={pct(metrics.b1.stability)} />
          </div>
        </>
      )}

      <p className="text-sm font-semibold" style={{ color: "var(--vs-charcoal)" }}>{bench.caption}</p>
      <p className="text-sm mb-3" style={{ color: "var(--vs-slate)" }}>
        Showing {strategyInfo(strategy)?.full}. {bench.source}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-[0.9375rem]" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
          <thead>
            <tr>
              <th className="text-left font-semibold pb-2.5 text-sm align-bottom" style={{ color: "var(--vs-slate)" }}>Metric</th>
              {bench.columns.map((c, ci) => {
                const on = ci === selected;
                return (
                  <th
                    key={c.strategy}
                    scope="col"
                    className="text-right pb-2.5 pt-2.5 px-3 text-sm align-bottom"
                    style={{
                      color: on ? "var(--vs-forest)" : "var(--vs-slate)",
                      fontWeight: on ? 700 : 600,
                      background: on ? "var(--vs-mist)" : undefined,
                      borderRadius: on ? "10px 10px 0 0" : undefined,
                    }}
                  >
                    {c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {bench.rows.map((r, i) => {
              const last = i === bench.rows.length - 1;
              return (
                <tr key={r.label}>
                  <td className="py-2.5 pr-2" style={{ color: "var(--vs-charcoal)", borderTop: "1px solid var(--vs-fog)" }}>{r.label}</td>
                  {r.values.map((v, ci) => {
                    const on = ci === selected;
                    const best = r.best === ci;
                    return (
                      <td
                        key={ci}
                        className="py-2.5 px-3 text-right tabular"
                        style={{
                          background: on ? "var(--vs-mist)" : undefined,
                          color: on ? "var(--vs-forest)" : "var(--vs-charcoal)",
                          fontWeight: best ? 800 : 400,
                          borderTop: on ? "1px solid rgba(22,51,0,0.08)" : "1px solid var(--vs-fog)",
                          borderRadius: on && last ? "0 0 10px 10px" : undefined,
                        }}
                      >
                        {v}
                        {best && <span className="sr-only"> (best)</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm mt-4" style={{ color: "var(--vs-slate)" }}>
        Bold marks the best value in each row; the highlighted column is the strategy you selected. Live comparisons
        run B1 on a copy and never touch your plan or bookings.
      </p>
    </section>
  );
}

function Versus({ label, code, ours, base }: { label: string; code: string; ours: string; base: string }) {
  return (
    <div
      className="p-4"
      style={{
        background: "var(--vs-cobalt)",
        backgroundImage: "radial-gradient(80% 70% at 100% 0%, rgba(61,123,255,0.5), transparent 70%)",
        borderRadius: "var(--radius-card)",
      }}
    >
      <p className="tabular leading-none" style={{ color: "var(--vs-lime)" }}>
        <span className="text-[2.25rem] font-black tracking-[-0.04em]">{ours}</span>
        <span className="text-base font-semibold" style={{ color: "var(--vs-on-dark-soft)" }}> vs {base}</span>
      </p>
      <p className="text-sm mt-2" style={{ color: "var(--vs-on-dark-soft)" }}>{label}, {code} vs B1 full</p>
    </div>
  );
}
