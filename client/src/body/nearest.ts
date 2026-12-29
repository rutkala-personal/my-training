// Agreed names of client/src/body/nearest.ts (BODY-006).
export interface Point { x: number; y: number }
/** One drawn piece of a muscle in the units of the figure; its rings are closed outlines. A muscle has a shape for each side and view. */
export interface Shape { id: string; rings: Point[][] }
/** scale: how many screen pixels one unit of the figure has. */
const edges = (s: Shape) => s.rings.flatMap((r) => r.map((p, i): [Point, Point] => [p, r[(i + 1) % r.length]!]));
const inside = (p: Point, s: Shape) => edges(s).filter(([a, b]) => a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x).length % 2 === 1;
const dist = (p: Point, [a, b]: [Point, Point]) => { const dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / q)) : 0; return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
export function nearest(p: Point, shapes: Shape[], scale: number): string | null {
  const on = [...shapes].reverse().find((s) => inside(p, s)); if (on) return on.id;
  let best: string | null = null, d = 24;
  for (const s of shapes) for (const e of edges(s)) { const x = dist(p, e) * scale; if (x < d || (x === d && best === null)) { d = x; best = s.id; } }
  return best;
}
