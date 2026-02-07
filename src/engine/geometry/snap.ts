import type { Point2D, Wall } from '../../types';
import { distance, midpoint, angle } from './point';

export interface SnapResult {
  point: Point2D;
  type: 'endpoint' | 'midpoint' | 'angle' | 'grid' | 'none';
  sourceId?: string;
}

const SNAP_ENDPOINT_RADIUS = 0.3;
const SNAP_MIDPOINT_RADIUS = 0.2;

export function resolveSnap(
  cursor: Point2D,
  walls: Wall[],
  gridSize: number,
  snapEnabled: boolean,
  drawingStart: Point2D | null = null,
  shiftHeld = false
): SnapResult {
  if (!snapEnabled) {
    return { point: cursor, type: 'none' };
  }

  const candidates: (SnapResult & { distance: number; priority: number })[] = [];

  // 1. Endpoint snap (highest priority)
  for (const wall of walls) {
    for (const pt of [wall.start, wall.end]) {
      const dist = distance(cursor, pt);
      if (dist < SNAP_ENDPOINT_RADIUS) {
        candidates.push({
          point: { ...pt },
          type: 'endpoint',
          sourceId: wall.id,
          distance: dist,
          priority: 0,
        });
      }
    }
  }

  // 2. Midpoint snap
  for (const wall of walls) {
    const mid = midpoint(wall.start, wall.end);
    const dist = distance(cursor, mid);
    if (dist < SNAP_MIDPOINT_RADIUS) {
      candidates.push({
        point: mid,
        type: 'midpoint',
        sourceId: wall.id,
        distance: dist,
        priority: 1,
      });
    }
  }

  // 3. Angle constraint (when Shift held and drawing)
  if (shiftHeld && drawingStart) {
    const snapped = constrainToAngle(drawingStart, cursor);
    candidates.push({
      point: snapped,
      type: 'angle',
      distance: distance(cursor, snapped),
      priority: 2,
    });
  }

  // 4. Grid snap (fallback)
  const gridSnapped: Point2D = {
    x: Math.round(cursor.x / gridSize) * gridSize,
    y: Math.round(cursor.y / gridSize) * gridSize,
  };
  candidates.push({
    point: gridSnapped,
    type: 'grid',
    distance: distance(cursor, gridSnapped),
    priority: 3,
  });

  candidates.sort((a, b) => a.priority - b.priority || a.distance - b.distance);
  const best = candidates[0];
  return { point: best.point, type: best.type, sourceId: best.sourceId };
}

function constrainToAngle(from: Point2D, to: Point2D): Point2D {
  const angles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI,
    -(3 * Math.PI) / 4, -Math.PI / 2, -Math.PI / 4];
  const currentAngle = angle(from, to);
  const dist = distance(from, to);

  let closestAngle = angles[0];
  let minDiff = Infinity;
  for (const a of angles) {
    const diff = Math.abs(normalizeAngle(currentAngle - a));
    if (diff < minDiff) {
      minDiff = diff;
      closestAngle = a;
    }
  }

  return {
    x: from.x + Math.cos(closestAngle) * dist,
    y: from.y + Math.sin(closestAngle) * dist,
  };
}

function normalizeAngle(angle: number): number {
  while (angle > Math.PI) angle -= 2 * Math.PI;
  while (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}
