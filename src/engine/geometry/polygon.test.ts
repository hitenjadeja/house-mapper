import { describe, it, expect } from 'vitest';
import { signedArea, polygonArea, polygonCentroid, isClockwise } from './polygon';

describe('polygon geometry', () => {
  // CCW square in standard math coords (x-right, y-up)
  const ccwSquare = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];

  // CW square (reversed)
  const cwSquare = [...ccwSquare].reverse();

  describe('signedArea', () => {
    it('returns positive for CCW polygon (y-up convention)', () => {
      expect(signedArea(ccwSquare)).toBeCloseTo(1);
    });
    it('returns negative for CW polygon', () => {
      expect(signedArea(cwSquare)).toBeCloseTo(-1);
    });
  });

  describe('polygonArea', () => {
    it('returns absolute area', () => {
      expect(polygonArea(ccwSquare)).toBeCloseTo(1);
      expect(polygonArea(cwSquare)).toBeCloseTo(1);
    });
    it('computes triangle area', () => {
      const tri = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }];
      expect(polygonArea(tri)).toBeCloseTo(6);
    });
  });

  describe('polygonCentroid', () => {
    it('returns center of square', () => {
      const c = polygonCentroid(ccwSquare);
      expect(c.x).toBeCloseTo(0.5);
      expect(c.y).toBeCloseTo(0.5);
    });
  });

  describe('isClockwise', () => {
    it('detects CW polygon', () => {
      expect(isClockwise(cwSquare)).toBe(true);
    });
    it('detects CCW polygon', () => {
      expect(isClockwise(ccwSquare)).toBe(false);
    });
  });
});
