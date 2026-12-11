import { useState } from "react";
import { BellRing, ShieldCheck } from "lucide-react";
import type { GateAction } from "../types/live";

const fmtMoney = (n: number | null | undefined, currency: string) =>
  typeof n === "number"
    ? n.toLocaleString(undefined, { style: "currency", currency: currency || "USD", maximumFractionDigits: 0 })
    : "—";

function fmtValue(v: unknown, currency: string): string {
  if (typeof v === "number") return fmtMoney(v, currency);
  if (typeof v === "boolean") return v ? "yes" : "no";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return `${v.slice(5, 10)} ${v.slice(11, 16)}`;
  return v == null ? "—" : String(v);
}

/** A repair conflict: no plan meets every hard constraint and the user chooses. */
const isDecision = (a: GateAction) => a.kind === "decide";

/** T2 approval cards: option, old → new price and the difference, what changes, why. */
export default function ApprovalCards({
  approvals,
  onDecide,
}: {
  approvals: GateAction[];
  onDecide: (actionId: string, decision: "approve" | "reject") => Promise<string | null>;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function decide(id: string, decision: "approve" | "reject") {
    setBusy(id);
    const error = await onDecide(id, decision);
    setErrors((e) => ({ ...e, [id]: error ?? "" }));
    setBusy(null);
  }

  async function approveAll() {
    // A conflict is a real choice between two plans, so it is never accepted in bulk.
    for (const a of approvals) if (!isDecision(a)) await decide(a.action_id, "approve");
  }

  return (
    <section className="panel-dark on-dark" aria-labelledby="approvals-heading">
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2.5">
          <span className="panel-icon" style={{ background: "var(--vs-lime)", color: "var(--vs-cobalt)" }} aria-hidden="true">
            <ShieldCheck size={18} strokeWidth={2.25} />
          </span>
          <h3 id="approvals-heading" className="text-[1.5rem] font-black tracking-[-0.03em]">Approvals</h3>
          <span className="tag tabular">{approvals.length}</span>
        </div>
        {approvals.filter((a) => !isDecision(a)).length > 1 && (
          <button type="button" className="btn-on-dark btn-sm" onClick={approveAll} disabled={busy !== null}>
            Approve all
          </button>
        )}
      </div>
      <p className="text-[0.9375rem] mb-6" style={{ color: "var(--vs-on-dark-soft)" }}>
        T2 actions (book, change, cancel, pay) never run without your approval, not even after a timeout.
      </p>

      {approvals.length === 0 ? (
        <p
          className="text-[0.9375rem] p-5 text-center"
          style={{ border: "1.5px dashed rgba(255,255,255,0.28)", borderRadius: "var(--radius-card)", color: "var(--vs-on-dark-soft)" }}
        >
          Nothing is waiting for approval.
        </p>
      ) : (
        <ul className="space-y-3" role="list">
          {approvals.map((a) => (
            <li key={a.action_id} className="p-4" style={{ background: "var(--vs-paper)", borderRadius: "var(--radius-card)", color: "var(--vs-charcoal)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>{a.title}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <span className="tag tag-blue">{a.tier}</span>
                    <span className="tag tag-fog">{isDecision(a) ? "conflict" : a.kind}</span>
                    {!isDecision(a) && (
                      <span className={`tag ${a.refundable ? "" : "tag-fog"}`}>{a.refundable ? "refundable" : "non-refundable"}</span>
                    )}
                  </div>
                </div>
                {!isDecision(a) && <div className="text-right shrink-0">
                  {a.old_amount != null ? (
                    <>
                      <p className="text-sm tabular" style={{ color: "var(--vs-slate)" }}>
                        <s>{fmtMoney(a.old_amount, a.currency)}</s> → {fmtMoney(a.amount, a.currency)}
                      </p>
                      <p
                        className="text-lg font-black tabular tracking-[-0.02em]"
                        style={{ color: (a.price_difference ?? 0) > 0 ? "var(--vs-red)" : "var(--vs-forest)" }}
                      >
                        {(a.price_difference ?? 0) > 0 ? "+" : ""}
                        {fmtMoney(a.price_difference, a.currency)}
                      </p>
                    </>
                  ) : (
                    <p className="text-[1.375rem] font-black tabular tracking-[-0.02em]" style={{ color: "var(--vs-obsidian)" }}>
                      {fmtMoney(a.amount, a.currency)}
                    </p>
                  )}
                </div>}
              </div>

              {isDecision(a) && a.changes.length > 0 && (
                <ul className="mt-3 space-y-0.5" role="list" aria-label="Tasks the best available plan would change">
                  {a.changes.map((c) => (
                    <li key={c.field} className="text-sm">
                      <strong className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>{c.field.replace(/_/g, " ")}</strong>
                      {c.reason ? <span style={{ color: "var(--vs-slate)" }}>: {c.reason}</span> : null}
                    </li>
                  ))}
                </ul>
              )}
              {!isDecision(a) && a.changes.length > 0 && (
                <ul className="mt-3 space-y-0.5" role="list" aria-label="What changes">
                  {a.changes.map((c) => (
                    <li key={c.field} className="text-sm">
                      <span style={{ color: "var(--vs-slate)" }}>{c.field.replace(/_/g, " ")}:</span>{" "}
                      {fmtValue(c.old, a.currency)} → <strong className="font-semibold" style={{ color: "var(--vs-obsidian)" }}>{fmtValue(c.new, a.currency)}</strong>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-sm mt-2">
                <span style={{ color: "var(--vs-slate)" }}>Why:</span> {a.why}
              </p>
              {a.reminders > 0 && (
                <p className="text-sm mt-1.5 flex items-center gap-1.5" style={{ color: "var(--vs-charcoal)" }}>
                  <BellRing size={13} aria-hidden="true" /> Reminder sent ×{a.reminders}: the offer is held, nothing is booked.
                </p>
              )}
              {(errors[a.action_id] || a.last_error) && (
                <p className="text-sm mt-1.5" style={{ color: "var(--vs-red)" }} role="alert">{errors[a.action_id] || a.last_error}</p>
              )}

              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  disabled={busy !== null}
                  onClick={() => decide(a.action_id, "approve")}
                >
                  {busy === a.action_id ? (isDecision(a) ? "Applying…" : "Booking…") : isDecision(a) ? "Accept best-effort plan" : "Approve"}
                </button>
                <button type="button" className="btn-secondary btn-sm" disabled={busy !== null} onClick={() => decide(a.action_id, "reject")}>
                  {isDecision(a) ? "Keep current plan" : "Reject"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
