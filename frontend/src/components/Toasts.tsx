import { useEffect } from "react";
import { Bell, CheckCircle, Undo2, X } from "lucide-react";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  tone: "info" | "success" | "warning";
  /** T1 action that can be undone from the toast. */
  undoActionId?: string;
}

const TONES = {
  info: { icon: "var(--vs-lime)" },
  success: { icon: "var(--vs-lime)" },
  warning: { icon: "#f2b55a" },
} as const;

/** T1 notifications ("Rebooked pickup for 19:30 · Undo") and short confirmations. */
export default function Toasts({
  toasts,
  onDismiss,
  onUndo,
}: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  onUndo: (actionId: string, toastId: string) => void;
}) {
  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
      style={{ width: "min(360px, calc(100vw - 2rem))" }}
      aria-live="polite"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} onUndo={onUndo} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss, onUndo }: { toast: Toast; onDismiss: (id: string) => void; onUndo: (actionId: string, toastId: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), toast.undoActionId ? 15000 : 6000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.undoActionId, onDismiss]);

  const tone = TONES[toast.tone];
  return (
    <div
      className="on-dark px-4 py-3.5 flex gap-3 items-start rise"
      style={{ backgroundColor: "var(--vs-cobalt-deep)", color: "#fff", borderRadius: 16, boxShadow: "var(--shadow-lift)", animationDuration: "0.45s" }}
    >
      <span style={{ color: tone.icon, marginTop: 2 }} aria-hidden="true">
        {toast.tone === "success" ? <CheckCircle size={17} strokeWidth={2} /> : <Bell size={17} strokeWidth={2} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{toast.title}</p>
        {toast.body && <p className="text-sm mt-0.5" style={{ color: "var(--vs-on-dark-soft)" }}>{toast.body}</p>}
        {toast.undoActionId && (
          <button
            type="button"
            className="btn-primary btn-sm mt-2.5"
            style={{ padding: "0.3125rem 0.875rem" }}
            onClick={() => onUndo(toast.undoActionId!, toast.id)}
          >
            <Undo2 size={14} strokeWidth={2} aria-hidden="true" /> Undo
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss"
        className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/10"
        style={{ color: "var(--vs-on-dark-soft)", background: "none", border: "none", cursor: "pointer" }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
