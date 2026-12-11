import { memo, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MarkerType,
  Position,
  getBezierPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";
import { Bus, Calendar, CloudSun, Hotel, Plane, Wallet } from "lucide-react";
import type { TaskSummary } from "../types/trip";
import type { GraphEdge, NodeHighlight, TripGraph as TripGraphData } from "../types/live";
import { EDGE, STATUS } from "../lib/status";

/**
 * Live Task Dependency Graph (React Flow).
 *
 * Columns follow dependency depth (left → right). Colours, as in the plan's
 * demo: grey = done, red = disrupted, amber = stale, green = regenerated;
 * a dashed blue outline means the node waits for a T2 approval.
 * Hover an edge to see its contract and whether it currently holds.
 */

const NODE_W = 188;
const NODE_H = 70;
const COL_GAP = 70;
const ROW_GAP = 16;
const MOBILE_ZOOM = 0.75;

const PALETTE = {
  done: STATUS.done,
  disrupted: STATUS.disrupted,
  stale: STATUS.stale,
  regenerated: STATUS.regenerated,
  failed: STATUS.failed,
} as const;

type Palette = keyof typeof PALETTE;

interface TaskNodeData {
  node: TaskSummary;
  highlight: NodeHighlight;
  visible: boolean;
  selected: boolean;
}

const hhmm = (iso: unknown) => (typeof iso === "string" && iso.length >= 16 ? iso.slice(11, 16) : "");

export function describe(node: TaskSummary): { title: string; sub: string } {
  const o = (node.output ?? {}) as Record<string, any>;
  switch (node.type) {
    case "FLIGHT": {
      const delay = Number(o.delay_minutes ?? 0);
      return {
        title: `${o.flight_number ?? "Flight"} ${o.origin_iata ?? ""}→${o.destination_iata ?? ""}`,
        sub: o.status === "cancelled"
          ? "cancelled"
          : `${hhmm(o.departure_time)}–${hhmm(o.arrival_time)}${delay ? ` · +${Math.round(delay / 6) / 10}h` : ""}`,
      };
    }
    case "STAY":
      return { title: String(o.hotel_name ?? "Hotel"), sub: `${o.nights ?? "?"} nights · ${o.room_type ?? ""}` };
    case "TRANSFER":
      return {
        title: o.direction === "departure" ? "Transfer to airport" : "Airport transfer",
        sub: `pickup ${hhmm(o.pickup_time)}`,
      };
    case "DAY_PLAN": {
      const acts = Array.isArray(o.activities) ? o.activities.length : 0;
      return { title: `Day ${o.day ?? node.id.match(/\d+/)?.[0] ?? ""} plan`, sub: `${acts} activities` };
    }
    case "WEATHER":
      return {
        title: `Weather day ${node.id.match(/\d+/)?.[0] ?? ""}`,
        sub: String(o.condition ?? "").replace("_", " ") + (o.is_storm ? " · storm" : ""),
      };
    case "BUDGET":
      return {
        title: "Budget check",
        sub: typeof o.total_cost === "number" ? `${Math.round(o.total_cost)} / ${Math.round(o.budget_limit)}` : "",
      };
    default:
      return { title: node.id, sub: "" };
  }
}

const ICONS: Record<string, React.ReactNode> = {
  FLIGHT: <Plane size={14} strokeWidth={2} />,
  STAY: <Hotel size={14} strokeWidth={2} />,
  TRANSFER: <Bus size={14} strokeWidth={2} />,
  DAY_PLAN: <Calendar size={14} strokeWidth={2} />,
  WEATHER: <CloudSun size={14} strokeWidth={2} />,
  BUDGET: <Wallet size={14} strokeWidth={2} />,
};

const TaskNodeView = memo(function TaskNodeView({ data }: NodeProps<TaskNodeData>) {
  const { node, highlight, visible, selected } = data;
  const key: Palette = node.status === "FAILED" ? "failed" : highlight ?? "done";
  const awaiting = node.status === "AWAITING_APPROVAL" && key === "done";
  const p = awaiting ? STATUS.awaiting : PALETTE[key];
  const { title, sub } = describe(node);
  const badge = node.status === "STALE" && key === "done" ? "Stale" : p.label;
  return (
    <div
      style={{
        width: NODE_W,
        height: NODE_H,
        borderRadius: 10,
        padding: "8px 10px",
        background: p.bg,
        border: `1.5px ${p.dashed ? "dashed" : "solid"} ${p.border}`,
        boxShadow: selected ? "0 0 0 3px #163300" : "none",
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(8px) scale(0.98)",
        transition: "opacity 0.45s cubic-bezier(0.16,1,0.3,1), transform 0.45s cubic-bezier(0.16,1,0.3,1), background-color 0.5s, border-color 0.5s",
        fontSize: 12,
        lineHeight: 1.3,
        cursor: "pointer",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
      title={`${node.id} · ${node.status} · v${node.version}`}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <div className="flex items-center gap-1.5 min-w-0" style={{ color: key === "regenerated" ? "#163300" : p.fg }}>
        {ICONS[node.type]}
        <span className="font-semibold truncate" style={{ color: "#0e0f0c" }}>{title}</span>
      </div>
      <div className="truncate" style={{ color: key === "regenerated" ? "#163300" : "#6a6c6a", marginTop: 2 }}>{sub}</div>
      <div className="flex items-center justify-between" style={{ marginTop: 4 }}>
        <span
          className="font-semibold"
          style={{ fontSize: 10.5, padding: "1px 7px", borderRadius: 9999, color: p.tagFg, background: p.tagBg }}
        >
          {badge}
        </span>
        <span className="tabular" style={{ fontSize: 10.5, color: key === "regenerated" ? "#163300" : "#6a6c6a" }}>v{node.version}</span>
      </div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
});

interface ContractEdgeData {
  edge: GraphEdge;
  hovered: boolean;
  hot: boolean;
}

function ContractEdgeView(props: EdgeProps<ContractEdgeData>) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, data, style } = props;
  const [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  const edge = data?.edge;
  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} style={style} interactionWidth={18} />
      {data?.hovered && edge && (
        <EdgeLabelRenderer>
          <div
            className="px-3.5 py-2.5 text-xs"
            style={{
              position: "absolute",
              transform: `translate(-50%, -110%) translate(${labelX}px, ${labelY}px)`,
              background: "var(--vs-cobalt-deep)",
              color: "#fff",
              borderRadius: 10,
              boxShadow: "var(--shadow-float)",
              maxWidth: 280,
              pointerEvents: "none",
              zIndex: 1000,
            }}
          >
            <p className="font-semibold" style={{ color: "var(--vs-lime)" }}>{edge.contract}</p>
            <p style={{ color: "var(--vs-on-dark-soft)" }}>{edge.description}</p>
            <p className="font-semibold" style={{ color: edge.holds === false ? "#ff9b94" : "#fff", marginTop: 3 }}>
              {edge.holds === false ? "Broken" : "Holds"}
              {edge.explanation ? ` — ${edge.explanation}` : ""}
            </p>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = { task: TaskNodeView };
const edgeTypes = { contract: ContractEdgeView };

/** Column = longest-path depth; rows ordered by the parents' average row (fewer crossings). */
function layout(graph: TripGraphData): { pos: Record<string, { x: number; y: number }>; depth: Record<string, number> } {
  const parents: Record<string, string[]> = {};
  for (const n of graph.nodes) parents[n.id] = [];
  for (const e of graph.edges) parents[e.destination_id]?.push(e.source_id);
  const depth: Record<string, number> = {};
  for (const n of graph.nodes) {
    // graph.nodes arrive in topological order from the API
    depth[n.id] = Math.max(-1, ...parents[n.id].map((p) => depth[p] ?? 0)) + 1;
  }
  const rootRank = (n: TaskSummary) =>
    n.id === "flight_outbound" ? -1 : n.id === "flight_return" ? 99 : Number(n.id.match(/\d+/)?.[0] ?? 50);
  const columns: string[][] = [];
  for (const n of graph.nodes) (columns[depth[n.id]] ??= []).push(n.id);
  const row: Record<string, number> = {};
  const byId = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));
  columns.forEach((col, d) => {
    const key = (id: string) =>
      d === 0
        ? rootRank(byId[id])
        : parents[id].reduce((s, p) => s + (row[p] ?? 0), 0) / Math.max(1, parents[id].length);
    col.sort((a, b) => key(a) - key(b) || a.localeCompare(b));
    col.forEach((id, i) => (row[id] = i));
  });
  const tallest = Math.max(...columns.map((c) => c.length));
  const pos: Record<string, { x: number; y: number }> = {};
  columns.forEach((col, d) => {
    const offset = ((tallest - col.length) * (NODE_H + ROW_GAP)) / 2;
    col.forEach((id, i) => {
      pos[id] = { x: d * (NODE_W + COL_GAP), y: offset + i * (NODE_H + ROW_GAP) };
    });
  });
  return { pos, depth };
}

export default function TripGraph({
  graph,
  highlight,
  selectedId,
  onSelect,
}: {
  graph: TripGraphData;
  highlight: Record<string, NodeHighlight>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { pos, depth } = useMemo(() => layout(graph), [graph]);
  const maxDepth = Math.max(0, ...Object.values(depth));
  const [shownDepth, setShownDepth] = useState(-1);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);
  const flow = useRef<ReactFlowInstance | null>(null);
  const [narrow, setNarrow] = useState(() => window.innerWidth < 768);
  const narrowRef = useRef(narrow);
  const contentH = useMemo(() => Math.max(0, ...Object.values(pos).map((p) => p.y)) + NODE_H, [pos]);
  // Phones keep a legible zoom and pan from the first column instead of shrinking the whole graph.
  const height = narrow ? Math.round(contentH * MOBILE_ZOOM + 40) : 580;
  const fit = (duration?: number) => {
    if (narrowRef.current) flow.current?.setViewport({ x: 16, y: 20, zoom: MOBILE_ZOOM }, { duration });
    else flow.current?.fitView({ padding: 0.08, duration });
  };

  useEffect(() => {
    const refit = () => {
      narrowRef.current = window.innerWidth < 768;
      setNarrow(narrowRef.current);
      fit();
    };
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  // "The graph builds live": reveal the columns in execution (topological) order.
  // The parent remounts this component (key) for a new trip, which restarts the reveal.
  useEffect(() => {
    let d = -1;
    const timer = setInterval(() => {
      d += 1;
      setShownDepth(d);
      if (d >= maxDepth) {
        clearInterval(timer);
        fit(300);
      }
    }, 260);
    return () => clearInterval(timer);
  }, [maxDepth]);

  const nodes: Node<TaskNodeData>[] = useMemo(
    () =>
      graph.nodes.map((n) => ({
        id: n.id,
        type: "task",
        position: pos[n.id],
        data: {
          node: n,
          highlight: highlight[n.id] ?? null,
          visible: depth[n.id] <= shownDepth,
          selected: n.id === selectedId,
        },
        draggable: false,
        ariaLabel: `${describe(n).title}, ${n.status.toLowerCase().replace("_", " ")}`,
      })),
    [graph, pos, depth, highlight, shownDepth, selectedId],
  );

  const edges: Edge<ContractEdgeData>[] = useMemo(
    () =>
      graph.edges.map((e) => {
        const id = `${e.source_id}->${e.destination_id}`;
        const visible = depth[e.source_id] <= shownDepth && depth[e.destination_id] <= shownDepth;
        const hot = Boolean(highlight[e.source_id] && highlight[e.destination_id]);
        const colour = e.holds === false ? EDGE.broken : hot ? EDGE.hot : EDGE.idle;
        return {
          id,
          source: e.source_id,
          target: e.destination_id,
          type: "contract",
          data: { edge: e, hovered: hoveredEdge === id, hot },
          hidden: !visible,
          animated: hot,
          style: {
            stroke: colour,
            strokeWidth: hoveredEdge === id || hot || e.holds === false ? 2 : 1.2,
            strokeDasharray: e.holds === false ? "5 4" : undefined,
          },
          markerEnd: { type: MarkerType.ArrowClosed, color: colour, width: 14, height: 14 },
        };
      }),
    [graph, depth, shownDepth, highlight, hoveredEdge],
  );

  return (
    <div
      className="graph-paper"
      style={{ height, borderRadius: 28, boxShadow: "var(--shadow-ring)", overflow: "hidden" }}
      aria-label="Task dependency graph"
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.08 }}
        onInit={(instance) => {
          flow.current = instance;
          fit();
        }}
        minZoom={0.3}
        maxZoom={1.6}
        zoomOnScroll={false}
        preventScrolling={false}
        nodesConnectable={false}
        onEdgeMouseEnter={(_, e) => setHoveredEdge(e.id)}
        onEdgeMouseLeave={() => setHoveredEdge(null)}
        onNodeClick={(_, n) => onSelect(n.id === selectedId ? null : n.id)}
        onPaneClick={() => onSelect(null)}
      >
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
    </div>
  );
}

export function GraphLegend() {
  const items = [STATUS.done, STATUS.disrupted, STATUS.stale, STATUS.regenerated, STATUS.awaiting];
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm" style={{ color: "var(--vs-charcoal)" }}>
      {items.map((s) => (
        <span key={s.label} className="flex items-center gap-2">
          <span
            className="inline-block"
            style={{ width: 18, height: 12, borderRadius: 4, background: s.bg, border: `1.5px ${s.dashed ? "dashed" : "solid"} ${s.border}` }}
            aria-hidden="true"
          />
          {s.label}
        </span>
      ))}
      <span className="hidden md:inline" style={{ color: "var(--vs-charcoal)" }}>Hover an arrow to read its contract.</span>
      <span className="md:hidden" style={{ color: "var(--vs-charcoal)" }}>Drag the graph to see every task.</span>
    </div>
  );
}
