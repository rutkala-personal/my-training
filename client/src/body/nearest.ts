// Finds the muscle under a point, or the nearest one within reach, for a figure drawn in its own units.
// A muscle under the point wins over a near one; inside several shapes the last one in the list wins.

/** A point in the units of the figure. */
export interface Point { x: number; y: number }

/** One drawn piece of a muscle in the units of the figure; its rings are closed outlines. A muscle has a shape for each side and view. */
export interface Shape { id: string; rings: Point[][] }

/** The distance in screen pixels within which a muscle near the finger is taken. */
const REACH_PIXELS = 24;

/** A straight line between two points of a figure. */
type Edge = [Point, Point];

/** The lines of a closed outline, the last point joined back to the first. */
function edgesOf(ring: Point[]): Edge[] {
  const first = ring[0];
  if (first === undefined) {
    return [];
  }
  const edges: Edge[] = [];
  let from = first;
  for (const to of ring.slice(1)) {
    edges.push([from, to]);
    from = to;
  }
  edges.push([from, first]);
  return edges;
}

/** True when a line crosses the ray that goes from the point to the right. */
function crosses(edge: Edge, point: Point): boolean {
  const [a, b] = edge;
  if (a.y > point.y === b.y > point.y) {
    return false;
  }
  const xAtHeight = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
  return point.x < xAtHeight;
}

/** True when the point lies inside the shape, a hole in a ring leaving it outside. */
function isInside(shape: Shape, point: Point): boolean {
  let count = 0;
  for (const ring of shape.rings) {
    for (const edge of edgesOf(ring)) {
      if (crosses(edge, point)) {
        count += 1;
      }
    }
  }
  return count % 2 === 1;
}

/** The distance in units from the point to a line. */
function distanceToEdge(point: Point, edge: Edge): number {
  const [a, b] = edge;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared;
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(a.x + t * dx - point.x, a.y + t * dy - point.y);
}

/** The distance in units from the point to the nearest border of the shape. */
function distanceToShape(point: Point, shape: Shape): number {
  let best = Infinity;
  for (const ring of shape.rings) {
    for (const edge of edgesOf(ring)) {
      best = Math.min(best, distanceToEdge(point, edge));
    }
  }
  return best;
}

/** The id of the last shape that holds the point, or null. */
function idUnder(point: Point, shapes: Shape[]): string | null {
  let found: string | null = null;
  for (const shape of shapes) {
    if (isInside(shape, point)) {
      found = shape.id;
    }
  }
  return found;
}

/** The id of the shape whose border is closest within the reach, or null. */
function idNear(point: Point, shapes: Shape[], scale: number): string | null {
  let found: string | null = null;
  let bestPixels = Infinity;
  for (const shape of shapes) {
    const pixels = distanceToShape(point, shape) * scale;
    if (pixels <= REACH_PIXELS && pixels < bestPixels) {
      bestPixels = pixels;
      found = shape.id;
    }
  }
  return found;
}

/** The muscle under the point, else the nearest one within 24 screen pixels, else null. */
export function nearest(point: Point, shapes: Shape[], scale: number): string | null {
  return idUnder(point, shapes) ?? idNear(point, shapes, scale);
}
