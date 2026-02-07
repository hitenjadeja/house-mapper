import { describe, it, expect } from 'vitest';
import { computeOpeningPlacement, getOpeningWorldPosition } from './openingPlacer';
import type { Wall, Opening } from '../../types';

function makeWall(sx: number, sy: number, ex: number, ey: number): Wall {
  return {
    id: 'w1',
    floorId: 'f1',
    start: { x: sx, y: sy },
    end: { x: ex, y: ey },
    thickness: 0.15,
    height: 2.7,
    material: 'drywall',
    openings: [],
  };
}

function makeOpening(posOnWall: number, width: number): Opening {
  return {
    id: 'o1',
    wallId: 'w1',
    type: 'door',
    positionOnWall: posOnWall,
    width,
    height: 2.1,
    sillHeight: 0,
    style: 'single',
  };
}

describe('openingPlacer', () => {
  describe('computeOpeningPlacement', () => {
    it('places opening at click point on wall', () => {
      const wall = makeWall(0, 0, 10, 0);
      const result = computeOpeningPlacement({ x: 5, y: 0 }, wall, 0.9, []);
      expect(result.valid).toBe(true);
      expect(result.positionOnWall).toBeCloseTo(0.5);
    });

    it('clamps opening to not exceed wall ends', () => {
      const wall = makeWall(0, 0, 10, 0);
      // Click near the start of wall
      const result = computeOpeningPlacement({ x: 0.1, y: 0 }, wall, 0.9, []);
      expect(result.valid).toBe(true);
      // Should be clamped: positionOnWall >= halfWidthT + margin
      expect(result.positionOnWall!).toBeGreaterThan(0.04);
    });

    it('rejects overlapping openings', () => {
      const wall = makeWall(0, 0, 10, 0);
      const existing = [makeOpening(0.5, 0.9)];
      // Try to place another opening at the same spot
      const result = computeOpeningPlacement({ x: 5, y: 0 }, wall, 0.9, existing);
      expect(result.valid).toBe(false);
    });

    it('allows non-overlapping openings', () => {
      const wall = makeWall(0, 0, 10, 0);
      const existing = [makeOpening(0.2, 0.9)];
      const result = computeOpeningPlacement({ x: 8, y: 0 }, wall, 0.9, existing);
      expect(result.valid).toBe(true);
    });
  });

  describe('getOpeningWorldPosition', () => {
    it('returns midpoint for position 0.5', () => {
      const wall = makeWall(0, 0, 10, 0);
      const pos = getOpeningWorldPosition(wall, 0.5);
      expect(pos.x).toBeCloseTo(5);
      expect(pos.y).toBeCloseTo(0);
    });

    it('returns start for position 0', () => {
      const wall = makeWall(2, 3, 8, 3);
      const pos = getOpeningWorldPosition(wall, 0);
      expect(pos.x).toBeCloseTo(2);
      expect(pos.y).toBeCloseTo(3);
    });
  });
});
