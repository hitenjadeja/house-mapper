import type { Point2D, Point3D, Floor, Wall } from '../../types';
import { polygonBounds, ensureCounterClockwise } from '../geometry/polygon';
import { normalize, subtract, perpendicular, scale, add } from '../geometry/point';

export function extractBuildingFootprint(floor: Floor): Point2D[] {
  if (floor.walls.length === 0) return [];

  // Collect all unique endpoints
  const points: Point2D[] = [];
  for (const wall of floor.walls) {
    points.push(wall.start, wall.end);
  }

  // Compute convex hull as simple footprint approximation
  return convexHull(points);
}

export function offsetPolygon(polygon: Point2D[], offset: number): Point2D[] {
  if (polygon.length < 3) return polygon;
  const result: Point2D[] = [];

  for (let i = 0; i < polygon.length; i++) {
    const prev = polygon[(i - 1 + polygon.length) % polygon.length];
    const curr = polygon[i];
    const next = polygon[(i + 1) % polygon.length];

    const edge1 = normalize(subtract(curr, prev));
    const edge2 = normalize(subtract(next, curr));

    const n1 = perpendicular(edge1);
    const n2 = perpendicular(edge2);

    const bisector = normalize(add(n1, n2));
    const dot = n1.x * bisector.x + n1.y * bisector.y;
    const dist = dot !== 0 ? offset / dot : offset;

    result.push(add(curr, scale(bisector, dist)));
  }

  return result;
}

function convexHull(points: Point2D[]): Point2D[] {
  if (points.length < 3) return [...points];

  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);

  const cross = (o: Point2D, a: Point2D, b: Point2D) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower: Point2D[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (const p of sorted.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export function point2Dto3D(p: Point2D, y: number): Point3D {
  return { x: p.x, y, z: p.y };
}
