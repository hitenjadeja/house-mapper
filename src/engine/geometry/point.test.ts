import { describe, it, expect } from 'vitest';
import {
  distance, midpoint, add, subtract, scale, normalize,
  dot, cross, angle, rotatePoint, lerp, pointsEqual,
} from './point';

describe('point geometry', () => {
  describe('distance', () => {
    it('returns 0 for same point', () => {
      expect(distance({ x: 3, y: 4 }, { x: 3, y: 4 })).toBe(0);
    });
    it('computes euclidean distance', () => {
      expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    });
    it('works with negative coords', () => {
      expect(distance({ x: -1, y: -1 }, { x: 2, y: 3 })).toBe(5);
    });
  });

  describe('midpoint', () => {
    it('computes midpoint', () => {
      expect(midpoint({ x: 0, y: 0 }, { x: 4, y: 6 })).toEqual({ x: 2, y: 3 });
    });
  });

  describe('add / subtract / scale', () => {
    it('adds vectors', () => {
      expect(add({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 });
    });
    it('subtracts vectors', () => {
      expect(subtract({ x: 5, y: 7 }, { x: 2, y: 3 })).toEqual({ x: 3, y: 4 });
    });
    it('scales vector', () => {
      expect(scale({ x: 3, y: 4 }, 2)).toEqual({ x: 6, y: 8 });
    });
  });

  describe('normalize', () => {
    it('returns unit vector', () => {
      const n = normalize({ x: 3, y: 4 });
      expect(n.x).toBeCloseTo(0.6);
      expect(n.y).toBeCloseTo(0.8);
    });
    it('handles zero vector', () => {
      expect(normalize({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
    });
  });

  describe('dot / cross', () => {
    it('computes dot product', () => {
      expect(dot({ x: 1, y: 2 }, { x: 3, y: 4 })).toBe(11);
    });
    it('computes cross product (2D)', () => {
      expect(cross({ x: 1, y: 0 }, { x: 0, y: 1 })).toBe(1);
    });
    it('perpendicular vectors have zero dot product', () => {
      expect(dot({ x: 1, y: 0 }, { x: 0, y: 1 })).toBe(0);
    });
  });

  describe('angle', () => {
    it('returns 0 for due-east', () => {
      expect(angle({ x: 0, y: 0 }, { x: 1, y: 0 })).toBe(0);
    });
    it('returns π/2 for due-south (y-down)', () => {
      expect(angle({ x: 0, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(Math.PI / 2);
    });
    it('returns π for due-west', () => {
      expect(angle({ x: 0, y: 0 }, { x: -1, y: 0 })).toBeCloseTo(Math.PI);
    });
  });

  describe('rotatePoint', () => {
    it('rotates 90° CCW around origin', () => {
      const r = rotatePoint({ x: 1, y: 0 }, { x: 0, y: 0 }, Math.PI / 2);
      expect(r.x).toBeCloseTo(0);
      expect(r.y).toBeCloseTo(1);
    });
  });

  describe('lerp', () => {
    it('returns start at t=0', () => {
      expect(lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0)).toEqual({ x: 0, y: 0 });
    });
    it('returns end at t=1', () => {
      expect(lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 1)).toEqual({ x: 10, y: 10 });
    });
    it('returns midpoint at t=0.5', () => {
      expect(lerp({ x: 0, y: 0 }, { x: 10, y: 10 }, 0.5)).toEqual({ x: 5, y: 5 });
    });
  });

  describe('pointsEqual', () => {
    it('same point is equal', () => {
      expect(pointsEqual({ x: 1, y: 2 }, { x: 1, y: 2 })).toBe(true);
    });
    it('close points within epsilon are equal', () => {
      expect(pointsEqual({ x: 1, y: 2 }, { x: 1.0005, y: 2.0005 })).toBe(true);
    });
    it('distant points are not equal', () => {
      expect(pointsEqual({ x: 1, y: 2 }, { x: 1.1, y: 2 })).toBe(false);
    });
  });
});
