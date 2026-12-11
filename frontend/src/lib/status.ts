/**
 * One status vocabulary for every task node, legend and illustration.
 * Untouched work stays white: what the system did NOT replan is a result too.
 */
export const STATUS = {
  done: { label: "Untouched", border: "rgba(14,15,12,0.16)", bg: "#ffffff", fg: "#163300", tagBg: "#e8ebe6", tagFg: "#454745", dashed: false },
  disrupted: { label: "Disrupted", border: "#cb272f", bg: "#fbe8e7", fg: "#cb272f", tagBg: "#cb272f", tagFg: "#ffffff", dashed: false },
  stale: { label: "Stale", border: "#d99a2b", bg: "#fcf1dc", fg: "#9a5800", tagBg: "#f6dfb4", tagFg: "#7a4600", dashed: false },
  regenerated: { label: "Regenerated", border: "#163300", bg: "#9fe870", fg: "#163300", tagBg: "#163300", tagFg: "#9fe870", dashed: false },
  failed: { label: "Failed", border: "#cb272f", bg: "#fbe8e7", fg: "#cb272f", tagBg: "#cb272f", tagFg: "#ffffff", dashed: false },
  awaiting: { label: "Awaiting approval", border: "#0b4c72", bg: "#ffffff", fg: "#0b4c72", tagBg: "#e3eef5", tagFg: "#0b4c72", dashed: true },
} as const;

export type StatusKey = keyof typeof STATUS;

export const EDGE = {
  idle: "#b9beb5",
  hot: "#d99a2b",
  broken: "#cb272f",
} as const;
