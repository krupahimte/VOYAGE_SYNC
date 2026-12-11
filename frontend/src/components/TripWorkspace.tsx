import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, Radio } from "lucide-react";
import TripGraph, { GraphLegend, describe } from "./TripGraph";
import { eventPhrase, makeHumanize } from "../lib/humanize";
import DisruptionPanel from "./DisruptionPanel";
import ApprovalCards from "./ApprovalCards";
import MetricsPanel from "./MetricsPanel";
import Toasts, { type Toast } from "./Toasts";
import {
  decideApproval,
  getActions,
  getApprovals,
  getGraph,
  getItinerary,
  getPresets,
  injectDisruption,
  undoAction,
} from "../lib/tripsApi";
import { useTripLive } from "../lib/useTripLive";
import type { TripItinerary } from "../types/trip";
import type {
  DisruptionPreset,
  DisruptionResult,
  GateAction,
  LiveMessage,
  NodeHighlight,
  ReplanMetrics,
  Strategy,
  TripGraph as TripGraphData,
} from "../types/live";

const STALE_PHASE_MS = 1400;

/**
 * The live demo for one trip: React Flow graph, disruption simulator,
 * approval cards, T1 toasts with undo, Risk Gate log and replan metrics.
 * Stays in sync with the backend over WS /ws/trips/{id}.
 */
export default function TripWorkspace({
  tripId,
  onItinerary,
}: {
  tripId: string;
  onItinerary: (it: TripItinerary) => void;
}) {
  const [graph, setGraph] = useState<TripGraphData | null>(null);
  const [approvals, setApprovals] = useState<GateAction[]>([]);
  const [actions, setActions] = useState<GateAction[]>([]);
  const [presets, setPresets] = useState<DisruptionPreset[]>([]);
  const [strategy, setStrategy] = useState<Strategy>("beam");
  const [compare, setCompare] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<DisruptionResult | null>(null);
  const [metrics, setMetrics] = useState<ReplanMetrics | null>(null);
  const [highlight, setHighlight] = useState<Record<string, NodeHighlight>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [error, setError] = useState("");
  const toasted = useRef(new Set<string>());
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const holdRefresh = useRef(false);
  const errorSeq = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const [g, a, log, it] = await Promise.all([
        getGraph(tripId), getApprovals(tripId), getActions(tripId), getItinerary(tripId),
      ]);
      setGraph(g);
      setApprovals(a);
      setActions(log);
      onItinerary(it);
      setError("");
    } catch (err) {
      setError(`Could not load the trip: ${(err as Error).message}`);
    }
  }, [tripId, onItinerary]);

  const scheduleRefresh = useCallback(() => {
    if (holdRefresh.current) return;
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(refresh, 250);
  }, [refresh]);

  // The parent remounts this component (key={tripId}) for another trip, so state starts fresh.
  useEffect(() => {
    refreshTimer.current = setTimeout(refresh, 0);
    getPresets().then(setPresets).catch(() => setPresets([]));
    return () => clearTimeout(refreshTimer.current);
  }, [tripId, refresh]);

  const humanize = useMemo(
    () => makeHumanize(Object.fromEntries((graph?.nodes ?? []).map((n) => [n.id, describe(n).title]))),
    [graph],
  );
  const humanizeRef = useRef(humanize);
  useEffect(() => {
    humanizeRef.current = humanize;
  }, [humanize]);

  const pushToast = useCallback((toast: Toast) => {
    if (toasted.current.has(toast.id)) return;
    toasted.current.add(toast.id);
    setToasts((t) => [...t.slice(-3), toast]);
  }, []);
  const dismiss = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const notifyT1 = useCallback(
    (a: GateAction) =>
      pushToast({
        id: a.action_id,
        title: `${a.title} (T1)`,
        body: a.why ? whyText(humanizeRef.current(a.why)) : undefined,
        tone: "info",
        undoActionId: a.undoable ? a.action_id : undefined,
      }),
    [pushToast],
  );

  const onLive = useCallback(
    (msg: LiveMessage) => {
      if (msg.type === "notification") notifyT1(msg.data as unknown as GateAction);
      if (msg.type === "approval_reminder") {
        const a = msg.data as unknown as GateAction;
        pushToast({ id: `${a.action_id}-r${a.reminders}`, title: "Approval still pending", body: `${a.title}: the offer is held.`, tone: "warning" });
      }
      if (msg.type !== "snapshot" && msg.type !== "pong") scheduleRefresh();
    },
    [notifyT1, pushToast, scheduleRefresh],
  );
  const live = useTripLive(tripId, onLive);

  async function simulate(scenario: string) {
    setBusy(scenario);
    setError("");
    holdRefresh.current = true;
    try {
      const res = await injectDisruption(tripId, scenario, strategy, compare);
      setResult(res);
      setMetrics(res.metrics);
      const target = res.event.target_node;
      if (res.status === "replanned") {
        // Demo step 4: stale nodes turn amber first, then the regenerated ones turn green.
        const stalePhase: Record<string, NodeHighlight> = { [target]: "disrupted" };
        for (const id of res.stale) if (id !== target) stalePhase[id] = "stale";
        setHighlight(stalePhase);
        await new Promise((r) => setTimeout(r, STALE_PHASE_MS));
        const done: Record<string, NodeHighlight> = { ...stalePhase };
        for (const id of res.regenerated) done[id] = "regenerated";
        if (!res.stale.includes(target)) done[target] = "disrupted";
        setHighlight(done);
      } else {
        setHighlight(res.status === "no_effect" ? { [target]: "disrupted" } : {});
      }
      holdRefresh.current = false;
      await refresh();
      res.actions.filter((a) => a.tier === "T1").forEach(notifyT1);
      const t2 = res.actions.filter((a) => a.tier === "T2" && a.status === "pending");
      if (t2.length) {
        pushToast({ id: `t2-${res.event.event_id}-${t2[0].action_id}`, title: "Approval needed", body: t2.map((a) => a.title).join(" · "), tone: "warning" });
      }
    } catch (err) {
      setError(`Disruption failed: ${(err as Error).message}`);
    } finally {
      holdRefresh.current = false;
      setBusy(null);
    }
  }

  async function decide(actionId: string, decision: "approve" | "reject"): Promise<string | null> {
    try {
      const out = await decideApproval(actionId, decision);
      const ref = out.node.output?.booking_ref;
      pushToast({
        id: `${actionId}-${decision}`,
        title: decision === "approve" ? `Booked ${ref ?? ""}`.trim() : "Rejected: nothing booked",
        body: out.action.title,
        tone: decision === "approve" ? "success" : "info",
      });
      await refresh();
      return null;
    } catch (err) {
      await refresh();
      return (err as Error).message;
    }
  }

  async function undo(actionId: string, toastId: string) {
    dismiss(toastId);
    try {
      const out = await undoAction(actionId);
      const broken = out.broken_edges.length;
      const pickup = out.node.output?.pickup_time;
      pushToast({
        id: `${actionId}-undo`,
        title: typeof pickup === "string" ? `Undone: pickup back to ${pickup.slice(11, 16)}` : `Undone: ${out.action.title}`,
        body: broken ? `${broken} contract(s) now broken (${out.broken_edges.map((e) => e.join(" → ")).join(", ")}).` : "All contracts hold.",
        tone: broken ? "warning" : "success",
      });
      setHighlight({});
      await refresh();
    } catch (err) {
      errorSeq.current += 1;
      pushToast({ id: `${actionId}-undo-err-${errorSeq.current}`, title: "Undo not possible", body: (err as Error).message, tone: "warning" });
    }
  }

  const selectedNode = graph?.nodes.find((n) => n.id === selected) ?? null;
  const recent = actions.slice(-8).reverse();
  // Undo only the newest action per task: older ones were already superseded.
  const latestPerNode = new Set<string>();
  const seenNodes = new Set<string>();
  for (const a of [...actions].reverse()) {
    if (!seenNodes.has(a.node_id)) {
      seenNodes.add(a.node_id);
      latestPerNode.add(a.action_id);
    }
  }

  return (
    <section id="live-plan" aria-labelledby="live-heading" className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 id="live-heading" className="section-title">Live plan</h2>
          <p className="lede mt-3">Your trip as a task dependency graph. Break something and watch only the affected branch change.</p>
        </div>
        <span
          className={`tag ${live === "live" ? "tag-dark" : "tag-fog"}`}
          style={{ fontSize: "0.8125rem", padding: "0.375rem 0.875rem", background: live === "live" ? undefined : "var(--vs-paper)" }}
          title={`WebSocket ${live} · trip ${tripId}`}
        >
          <Radio size={13} aria-hidden="true" />
          {live === "live" ? "Live updates" : live === "connecting" ? "Connecting…" : "Offline"}
          <span className="font-medium opacity-80 tabular">· trip {tripId}</span>
        </span>
      </div>

      {error && (
        <p className="text-[0.9375rem] px-4 py-3" style={{ color: "var(--vs-red)", background: "var(--vs-red-wash)", borderRadius: "var(--radius-card)" }} role="alert">
          {error}
        </p>
      )}

      <div>
        {graph ? (
          <TripGraph key={tripId} graph={graph} highlight={highlight} selectedId={selected} onSelect={setSelected} />
        ) : (
          <p className="p-6 panel" style={{ color: "var(--vs-charcoal)" }}>Loading graph…</p>
        )}
        <div className="mt-4 px-2 flex flex-col gap-3">
          <GraphLegend />
          {selectedNode && (
            <div className="p-4 text-sm" style={{ background: "var(--vs-mist)", borderRadius: "var(--radius-card)" }}>
              <p className="font-semibold" style={{ color: "var(--vs-forest)" }}>
                {selectedNode.id} · {selectedNode.type} · {selectedNode.status} · version {selectedNode.version}
              </p>
              <p className="mt-1" style={{ color: "var(--vs-charcoal)" }}>
                {Object.entries(selectedNode.output ?? {})
                  .filter(([, v]) => ["string", "number", "boolean"].includes(typeof v))
                  .slice(0, 12)
                  .map(([k, v]) => `${k}: ${String(v)}`)
                  .join(" · ")}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <div className="min-w-0">
          <DisruptionPanel
            presets={presets}
            strategy={strategy}
            onStrategy={setStrategy}
            compare={compare}
            onCompare={setCompare}
            busy={busy}
            onSimulate={simulate}
            result={result}
            humanize={humanize}
          />
        </div>
        <div className="min-w-0">
          <MetricsPanel metrics={metrics} strategy={strategy} humanize={humanize} />
        </div>
        <div className="min-w-0">
          <ApprovalCards approvals={approvals} onDecide={decide} />
        </div>
        <div className="min-w-0">
          <section className="panel panel-wash-mist" aria-labelledby="gate-log-heading">
            <div className="flex items-center gap-3 mb-2">
              <span className="panel-icon" style={{ background: "var(--vs-forest)", color: "var(--vs-lime)" }} aria-hidden="true">
                <Activity size={17} strokeWidth={2.25} />
              </span>
              <h3 id="gate-log-heading" className="panel-title">Risk Gate log</h3>
            </div>
            <p className="meta mb-4">T0 runs automatically · T1 runs and notifies, with undo · T2 waits for approval.</p>
            {recent.length === 0 ? (
              <p className="text-[0.9375rem]" style={{ color: "var(--vs-slate)" }}>No actions yet.</p>
            ) : (
              <ul role="list" className="timeline">
                {recent.map((a) => (
                  <li
                    key={a.action_id}
                    className={`text-[0.9375rem] flex items-start gap-3 py-2.5 ${a.tier === "T2" ? "t2" : a.tier === "T1" ? "t1" : "t0"}`}
                  >
                    <TierBadge tier={a.tier} />
                    <span className="min-w-0 flex-1" style={{ color: "var(--vs-charcoal)" }} title={a.reasons.join("; ")}>
                      {a.title}
                    </span>
                    {a.undoable && latestPerNode.has(a.action_id) ? (
                      <button type="button" className="btn-secondary btn-sm" style={{ padding: "0.25rem 0.75rem" }} onClick={() => undo(a.action_id, "")}>
                        Undo
                      </button>
                    ) : (
                      <span className="text-sm shrink-0" style={{ color: "var(--vs-slate)" }}>
                        {a.undoable ? "superseded" : a.status}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Toasts toasts={toasts} onDismiss={dismiss} onUndo={undo} />
    </section>
  );
}

function TierBadge({ tier }: { tier: string }) {
  const cls = tier === "T2" ? "tag-blue" : tier === "T1" ? "" : "tag-fog";
  return <span className={`tag ${cls} shrink-0 tabular`}>{tier}</span>;
}

function whyText(why: string): string {
  const phrase = eventPhrase(why);
  return phrase
    ? `Because of ${phrase}, this was done automatically. You can undo it.`
    : `Because ${why}. Done automatically: you can undo it.`;
}
