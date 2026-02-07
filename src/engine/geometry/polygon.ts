import type { Point2D } from '../../types';

export function signedArea(polygon: Point2D[]): number {
  let area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    area += polygon[i].x * polygon[j].y;
    area -= polygon[j].x * polygon[i].y;
  }
  return area / 2;
}

export function polygonArea(polygon: Point2D[]): number {
  return Math.abs(signedArea(polygon));
}

export function polygonCentroid(polygon: Point2D[]): Point2D {
  let cx = 0, cy = 0;
  const a = signedArea(polygon);
  if (Math.abs(a) < 0.0001) {
    const avg = polygon.reduce(
      (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
      { x: 0, y: 0 }
    );
    return { x: avg.x / polygon.length, y: avg.y / polygon.length };
  }
  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    const f = polygon[i].x * polygon[j].y - polygon[j].x * polygon[i].y;
    cx += (polygon[i].x + polygon[j].x) * f;
    cy += (polygon[i].y + polygon[j].y) * f;
  }
  const factor = 1 / (6 * a);
  return { x: cx * factor, y: cy * factor };
}

export function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    if (
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
}

export function isClockwise(polygon: Point2D[]): boolean {
  return signedArea(polygon) < 0;
}

export function ensureCounterClockwise(polygon: Point2D[]): Point2D[] {
  if (isClockwise(polygon)) return [...polygon].reverse();
  return polygon;
}

export function polygonBounds(polygon: Point2D[]): { min: Point2D; max: Point2D } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of polygon) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { min: { x: minX, y: minY }, max: { x: maxX, y: maxY } };
}
