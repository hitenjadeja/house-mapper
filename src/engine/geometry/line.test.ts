import { describe, it, expect } from 'vitest';
import { pointToLineDistance, projectPointOnLine, lineSegmentIntersection } from './line';

describe('line geometry', () => {
  describe('pointToLineDistance', () => {
    it('returns 0 for point on line', () => {
      const d = pointToLineDistance(
        { x: 5, y: 0 },
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } }
      );
      expect(d).toBeCloseTo(0);
    });
    it('returns perpendicular distance', () => {
      const d = pointToLineDistance(
        { x: 5, y: 3 },
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } }
      );
      expect(d).toBeCloseTo(3);
    });
    it('returns distance to endpoint when beyond segment', () => {
      const d = pointToLineDistance(
        { x: 15, y: 0 },
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } }
      );
      expect(d).toBeCloseTo(5);
    });
  });

  describe('projectPointOnLine', () => {
    it('projects onto midpoint', () => {
      const r = projectPointOnLine(
        { x: 5, y: 3 },
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } }
      );
      expect(r.point.x).toBeCloseTo(5);
      expect(r.point.y).toBeCloseTo(0);
      expect(r.t).toBeCloseTo(0.5);
    });
    it('clamps t to [0,1]', () => {
      const r = projectPointOnLine(
        { x: -5, y: 0 },
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } }
      );
      expect(r.t).toBe(0);
    });
  });

  describe('lineSegmentIntersection', () => {
    it('finds perpendicular intersection', () => {
      const r = lineSegmentIntersection(
        { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } },
        { start: { x: 5, y: 0 }, end: { x: 5, y: 10 } }
      );
      expect(r).not.toBeNull();
      expect(r!.point.x).toBeCloseTo(5);
      expect(r!.point.y).toBeCloseTo(5);
      expect(r!.t1).toBeCloseTo(0.5);
      expect(r!.t2).toBeCloseTo(0.5);
    });
    it('returns null for parallel lines', () => {
      const r = lineSegmentIntersection(
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } },
        { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } }
      );
      expect(r).toBeNull();
    });
    it('returns null for non-intersecting segments', () => {
      const r = lineSegmentIntersection(
        { start: { x: 0, y: 0 }, end: { x: 3, y: 0 } },
        { start: { x: 5, y: -1 }, end: { x: 5, y: 1 } }
      );
      expect(r).toBeNull();
    });
    it('detects T-junction (endpoint on segment)', () => {
      const r = lineSegmentIntersection(
        { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } },
        { start: { x: 5, y: 0 }, end: { x: 5, y: 5 } }
      );
      expect(r).not.toBeNull();
      expect(r!.point.x).toBeCloseTo(5);
      expect(r!.point.y).toBeCloseTo(0);
      expect(r!.t1).toBeCloseTo(0.5);
      expect(r!.t2).toBeCloseTo(0);
    });
  });
});
