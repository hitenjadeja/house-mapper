import type { Point2D, Wall, Opening } from '../../types';
import { distance, subtract, dot, scale, add } from '../geometry/point';

export interface PlacementResult {
  positionOnWall: number;
  valid: boolean;
  reason?: string;
}

export function computeOpeningPlacement(
  clickPoint: Point2D,
  wall: Wall,
  openingWidth: number,
  existingOpenings: Opening[]
): PlacementResult {
  const wallVec = subtract(wall.end, wall.start);
  const wallLen = distance(wall.start, wall.end);

  if (wallLen < openingWidth + 0.1) {
    return { positionOnWall: 0.5, valid: false, reason: 'Wall too short for this opening' };
  }

  // Project click point onto wall to get position (0..1)
  const pointVec = subtract(clickPoint, wall.start);
  let t = dot(pointVec, wallVec) / (wallLen * wallLen);

  // Clamp so opening fits within wall
  const halfWidthT = (openingWidth / 2) / wallLen;
  const minT = halfWidthT + 0.02;
  const maxT = 1 - halfWidthT - 0.02;
  t = Math.max(minT, Math.min(maxT, t));

  // Check overlap with existing openings
  for (const existing of existingOpenings) {
    const existingHalfT = (existing.width / 2) / wallLen;
    const existingMin = existing.positionOnWall - existingHalfT;
    const existingMax = existing.positionOnWall + existingHalfT;
    const newMin = t - halfWidthT;
    const newMax = t + halfWidthT;

    if (newMin < existingMax + 0.05 && newMax > existingMin - 0.05) {
      return { positionOnWall: t, valid: false, reason: 'Overlaps with existing opening' };
    }
  }

  return { positionOnWall: t, valid: true };
}

export function getOpeningWorldPosition(wall: Wall, positionOnWall: number): Point2D {
  return add(wall.start, scale(subtract(wall.end, wall.start), positionOnWall));
}
