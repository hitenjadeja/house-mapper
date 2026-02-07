import type { Point2D, LineSegment2D } from '../../types';
import { distance, dot, subtract, add, scale } from './point';

export function lineLength(line: LineSegment2D): number {
  return distance(line.start, line.end);
}

export function pointToLineDistance(point: Point2D, line: LineSegment2D): number {
  const lineVec = subtract(line.end, line.start);
  const pointVec = subtract(point, line.start);
  const lineLen = distance(line.start, line.end);
  if (lineLen === 0) return distance(point, line.start);

  let t = dot(pointVec, lineVec) / (lineLen * lineLen);
  t = Math.max(0, Math.min(1, t));

  const projection = add(line.start, scale(lineVec, t));
  return distance(point, projection);
}

export function projectPointOnLine(point: Point2D, line: LineSegment2D): { point: Point2D; t: number } {
  const lineVec = subtract(line.end, line.start);
  const pointVec = subtract(point, line.start);
  const lineLen = distance(line.start, line.end);
  if (lineLen === 0) return { point: { ...line.start }, t: 0 };

  const t = Math.max(0, Math.min(1, dot(pointVec, lineVec) / (lineLen * lineLen)));
  return {
    point: add(line.start, scale(lineVec, t)),
    t,
  };
}

export interface IntersectionResult {
  point: Point2D;
  t1: number;
  t2: number;
}

export function lineSegmentIntersection(
  a: LineSegment2D,
  b: LineSegment2D,
  epsilon = 0.0001
): IntersectionResult | null {
  const d1 = subtract(a.end, a.start);
  const d2 = subtract(b.end, b.start);
  const denom = d1.x * d2.y - d1.y * d2.x;

  if (Math.abs(denom) < epsilon) return null;

  const d = subtract(b.start, a.start);
  const t1 = (d.x * d2.y - d.y * d2.x) / denom;
  const t2 = (d.x * d1.y - d.y * d1.x) / denom;

  if (t1 < -epsilon || t1 > 1 + epsilon || t2 < -epsilon || t2 > 1 + epsilon) {
    return null;
  }

  return {
    point: add(a.start, scale(d1, t1)),
    t1: Math.max(0, Math.min(1, t1)),
    t2: Math.max(0, Math.min(1, t2)),
  };
}

export function lineDirection(line: LineSegment2D): Point2D {
  const len = distance(line.start, line.end);
  if (len === 0) return { x: 1, y: 0 };
  return {
    x: (line.end.x - line.start.x) / len,
    y: (line.end.y - line.start.y) / len,
  };
}

export function lineNormal(line: LineSegment2D): Point2D {
  const dir = lineDirection(line);
  return { x: -dir.y, y: dir.x };
}
