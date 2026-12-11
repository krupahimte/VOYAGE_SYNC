import { useEffect, useRef } from "react";

/**
 * Decorative hero globe: a dotted Earth in orthographic projection, centred on
 * the UK, with lime great-circle routes flying out of London. Drawn on canvas,
 * blended into the cobalt band. Purely decorative (aria-hidden).
 *
 * Land is a set of hand-simplified continent outlines (lon, lat), sampled into
 * dots, so no map data is fetched.
 */

type Pt = [number, number]; // [lon, lat]

const LAND: Pt[][] = [
  // Eurasia
  [[-10,36],[-9,43],[-2,43.5],[-4.5,48],[-1,49.5],[4,51.5],[8,54],[10,57],[5,58],[5,62],[14,67],[20,70],[28,71],[40,67],[44,68],[60,69],[70,73],[80,73],[100,77],[110,74],[130,71],[140,72],[160,70],[180,68],[180,62],[163,60],[156,51],[143,59],[135,54],[141,46],[130,42],[127,35],[122,40],[121,31],[117,24],[108,21],[106,10],[100,13],[103,1],[98,8],[97,16],[92,21],[88,22],[80,15],[77,8],[73,17],[67,25],[59,22],[52,16],[43,12],[39,21],[34,28],[35,33],[36,36],[30,36],[26,38],[28,41],[23,40],[21,38],[19,40],[16,38],[13,45],[8,44],[3,43],[-1,37],[-6,36],[-10,36]],
  // Great Britain
  [[-5.7,50],[1.5,51],[1.7,52.8],[0,53.5],[-2,55.8],[-1.8,57.6],[-3,58.6],[-5,58.6],[-6,56.5],[-5,55],[-3,54.8],[-3.3,53.4],[-4.6,53.2],[-5,51.7],[-5.7,50]],
  // Ireland
  [[-10,51.5],[-6,52],[-6,54.5],[-8,55.3],[-10,54],[-10,51.5]],
  // Africa
  [[-17,21],[-16,12],[-12,7],[-5,5],[5,4],[9,4],[9,-1],[12,-6],[13,-13],[12,-18],[15,-27],[18,-34],[25,-34],[32,-29],[35,-24],[41,-15],[40,-10],[39,-5],[43,0],[51,11],[43,12],[38,18],[33,28],[32,31],[25,32],[20,31],[11,33],[10,37],[3,37],[-6,36],[-10,30],[-13,27],[-17,21]],
  // Madagascar
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17],[44,-25]],
  // North America
  [[-168,66],[-162,70],[-140,70],[-125,70],[-110,73],[-95,72],[-85,70],[-80,73],[-65,63],[-62,58],[-56,52],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,25],[-82,27],[-85,30],[-90,29],[-97,27],[-97,22],[-91,19],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,8],[-85,11],[-92,15],[-105,20],[-110,23],[-115,30],[-117,33],[-121,35],[-124,40],[-124,47],[-128,51],[-135,57],[-145,60],[-152,59],[-158,56],[-165,60],[-168,66]],
  // Greenland
  [[-55,60],[-43,60],[-35,66],[-22,70],[-20,78],[-30,83],[-55,82],[-70,78],[-55,70],[-55,60]],
  // South America
  [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-5],[-38,-13],[-40,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-41],[-68,-50],[-70,-55],[-74,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,1],[-77,4],[-78,8]],
  // Australia
  [[114,-22],[122,-17],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-34],[129,-31],[115,-34],[114,-22]],
  // Japan
  [[130,31],[135,34],[140,35],[142,40],[140,42],[145,44],[141,45],[139,38],[133,35],[130,33],[130,31]],
  // Maritime South-East Asia
  [[95,5],[105,-6],[115,-8],[120,-9],[140,-8],[150,-10],[145,-3],[130,-1],[118,5],[110,1],[104,1],[95,5]],
];

const LONDON: Pt = [-0.13, 51.5];
const ROUTES: Pt[] = [
  [25.4, 36.4],   // Santorini
  [135.8, 35.0],  // Kyoto
  [-74.0, 40.7],  // New York
  [72.9, 19.1],   // Mumbai
  [-21.9, 64.1],  // Reykjavik
  [18.4, -33.9],  // Cape Town
];

const RAD = Math.PI / 180;

function inside(p: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Land dots on a roughly equal-area grid, computed once. */
function landDots(step = 1.8): Pt[] {
  const out: Pt[] = [];
  for (let lat = -58; lat <= 84; lat += step) {
    const dl = step / Math.max(Math.cos(lat * RAD), 0.2);
    for (let lon = -180; lon < 180; lon += dl) {
      const p: Pt = [lon, lat];
      if (LAND.some((poly) => inside(p, poly))) out.push(p);
    }
  }
  return out;
}

function toVec([lon, lat]: Pt): [number, number, number] {
  const c = Math.cos(lat * RAD);
  return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)];
}

/** Great-circle points between a and b (as unit vectors), t in 0..1. */
function slerp(a: number[], b: number[], t: number): number[] {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(dot);
  if (w < 1e-6) return a;
  const s = Math.sin(w);
  const k1 = Math.sin((1 - t) * w) / s;
  const k2 = Math.sin(t * w) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

export default function HeroGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dots = landDots().map(toVec);
    const london = toVec(LONDON);
    const routes = ROUTES.map(toVec);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(0); });
    ro.observe(canvas);

    // Orthographic projection of a unit vector for a view centred at (lon0, lat0).
    const project = (v: number[], lon0: number, lat0: number) => {
      const cl = Math.cos(lon0), sl = Math.sin(lon0), cp = Math.cos(lat0), sp = Math.sin(lat0);
      // rotate around z by -lon0
      const x1 = v[0] * cl + v[1] * sl;
      const y1 = -v[0] * sl + v[1] * cl;
      const z1 = v[2];
      // rotate around y by lat0 so the centre point faces the viewer (+x)
      const x2 = x1 * cp + z1 * sp;
      const z2 = -x1 * sp + z1 * cp;
      return { x: y1, y: -z2, depth: x2 };
    };

    let raf = 0;
    const start = performance.now();

    function draw(ms: number) {
      if (!ctx) return;
      const t = ms / 1000;
      const R = size * 0.46;
      const cx = size / 2, cy = size / 2;
      // Sway around the UK: from the Atlantic to the Middle East and back.
      const lon0 = (6 + 28 * Math.sin(t * 0.07)) * RAD;
      const lat0 = 40 * RAD;

      ctx.clearRect(0, 0, size, size);

      // Atmosphere: a soft lighter-cobalt sphere.
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.08);
      g.addColorStop(0, "rgba(90, 150, 255, 0.38)");
      g.addColorStop(0.7, "rgba(40, 100, 220, 0.16)");
      g.addColorStop(1, "rgba(0, 40, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.08, 0, Math.PI * 2);
      ctx.fill();

      // Rim.
      ctx.strokeStyle = "rgba(201, 216, 244, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Graticule: every 30° of longitude and latitude, front side only.
      ctx.strokeStyle = "rgba(201, 216, 244, 0.09)";
      const line = (pts: Pt[]) => {
        ctx.beginPath();
        let pen = false;
        for (const p of pts) {
          const q = project(toVec(p), lon0, lat0);
          if (q.depth <= 0) { pen = false; continue; }
          const X = cx + q.x * R, Y = cy + q.y * R;
          if (pen) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); pen = true; }
        }
        ctx.stroke();
      };
      for (let lon = -180; lon < 180; lon += 30) {
        const pts: Pt[] = [];
        for (let lat = -88; lat <= 88; lat += 4) pts.push([lon, lat]);
        line(pts);
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts: Pt[] = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push([lon, lat]);
        line(pts);
      }

      // Land dots, brighter toward the centre of the disc.
      for (const v of dots) {
        const q = project(v, lon0, lat0);
        if (q.depth <= 0.02) continue;
        ctx.fillStyle = `rgba(232, 240, 255, ${0.1 + 0.3 * q.depth})`;
        ctx.beginPath();
        ctx.arc(cx + q.x * R, cy + q.y * R, 1.15 + 0.5 * q.depth, 0, Math.PI * 2);
        ctx.fill();
      }

      // Routes out of London: a faint lime arc and a bright travelling head.
      const lq = project(london, lon0, lat0);
      routes.forEach((dest, i) => {
        const N = 64;
        const pts: { x: number; y: number; d: number }[] = [];
        for (let k = 0; k <= N; k++) {
          const s = k / N;
          const v = slerp(london, dest, s);
          const lift = 1 + 0.13 * Math.sin(Math.PI * s); // arcs rise off the surface
          const q = project(v, lon0, lat0);
          pts.push({ x: cx + q.x * R * lift, y: cy + q.y * R * lift, d: q.depth });
        }
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "rgba(159, 232, 112, 0.42)";
        ctx.beginPath();
        let pen = false;
        for (const p of pts) {
          if (p.d <= -0.05) { pen = false; continue; }
          if (pen) ctx.lineTo(p.x, p.y); else { ctx.moveTo(p.x, p.y); pen = true; }
        }
        ctx.stroke();

        // Destination dot.
        const end = pts[N];
        if (end.d > 0) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.beginPath();
          ctx.arc(end.x, end.y, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Travelling head (skipped when motion is reduced).
        if (!reduce) {
          const phase = (((t * 0.16 + i / ROUTES.length) % 1) + 1) % 1;
          const idx = Math.min(N, Math.max(0, Math.floor(phase * N)));
          const head = pts[idx];
          if (head.d > -0.05) {
            const hg = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 9);
            hg.addColorStop(0, "rgba(159, 232, 112, 0.95)");
            hg.addColorStop(1, "rgba(159, 232, 112, 0)");
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(head.x, head.y, 9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // London hub: lime dot with a slow pulse ring.
      if (lq.depth > 0) {
        const X = cx + lq.x * R, Y = cy + lq.y * R;
        const pulse = reduce ? 0.5 : (t * 0.6) % 1;
        ctx.strokeStyle = `rgba(159, 232, 112, ${0.6 * (1 - pulse)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(X, Y, 5 + 16 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#9fe870";
        ctx.beginPath();
        ctx.arc(X, Y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (reduce) {
      draw(0);
    } else {
      const loop = (now: number) => {
        draw(Math.max(0, now - start)); // rAF timestamps can precede start
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
