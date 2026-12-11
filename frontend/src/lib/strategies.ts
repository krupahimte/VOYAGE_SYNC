import type { Strategy } from "../types/live";

/** Re-planning strategies as the paper names them (E1, E2, B2, B1), with a plain-language definition of each. */
export const STRATEGIES: Array<{ value: Strategy; code: string; name: string; full: string; definition: string }> = [
  {
    value: "contract",
    code: "E1",
    name: "Contract",
    full: "E1 · Contract-based dependency",
    definition:
      "Each edge of the task graph carries a contract. When a disruption hits, only the tasks whose contracts actually break are regenerated; everything else is kept as it is.",
  },
  {
    value: "beam",
    code: "E2",
    name: "Beam",
    full: "E2 · Contract-based dependency + beam search",
    definition:
      "The same contract-pruned set of tasks as E1, repaired with beam search (W = 10): it keeps the 10 best partial repairs, checks every candidate against the 7 hard constraints, and reports a conflict instead of saving an invalid plan.",
  },
  {
    value: "naive",
    code: "B2",
    name: "Naive",
    full: "B2 · Naive downstream",
    definition: "Baseline: every task downstream of the disruption is regenerated, whether or not its contract broke.",
  },
  {
    value: "full",
    code: "B1",
    name: "Full",
    full: "B1 · Full replan",
    definition: "Baseline: the whole plan is regenerated from scratch after any disruption.",
  },
];

export const strategyInfo = (s: string) => STRATEGIES.find((x) => x.value === s);
