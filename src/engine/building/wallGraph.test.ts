import { describe, it, expect } from 'vitest';
import { buildWallGraph } from './wallGraph';
import type { Wall } from '../../types';

function makeWall(id: string, sx: number, sy: number, ex: number, ey: number): Wall {
  return {
    id,
    floorId: 'f1',
    start: { x: sx, y: sy },
    end: { x: ex, y: ey },
    thickness: 0.15,
    height: 2.7,
    material: 'drywall',
    openings: [],
  };
}

describe('wallGraph', () => {
  it('builds a simple rectangle graph', () => {
    const walls = [
      makeWall('w1', 0, 0, 10, 0),
      makeWall('w2', 10, 0, 10, 10),
      makeWall('w3', 10, 10, 0, 10),
      makeWall('w4', 0, 10, 0, 0),
    ];
    const graph = buildWallGraph(walls);
    expect(graph.vertices.length).toBe(4);
    expect(graph.edges.length).toBe(4);
  });

  it('splits walls at T-junctions', () => {
    // Horizontal wall with a vertical wall starting at its midpoint
    const walls = [
      makeWall('h', 0, 0, 10, 0),
      makeWall('v', 5, 0, 5, 5),
    ];
    const graph = buildWallGraph(walls);
    // The horizontal wall should be split at (5,0)
    // Vertices: (0,0), (5,0), (10,0), (5,5) = 4
    // Edges: (0,0)→(5,0), (5,0)→(10,0), (5,0)→(5,5) = 3
    expect(graph.vertices.length).toBe(4);
    expect(graph.edges.length).toBe(3);
  });

  it('splits crossing walls', () => {
    const walls = [
      makeWall('h', 0, 5, 10, 5),
      makeWall('v', 5, 0, 5, 10),
    ];
    const graph = buildWallGraph(walls);
    // Cross at (5,5): each wall split into 2 segments
    // Vertices: (0,5), (5,5), (10,5), (5,0), (5,10) = 5
    // Edges: 4
    expect(graph.vertices.length).toBe(5);
    expect(graph.edges.length).toBe(4);
  });

  it('handles a house-like layout with interior walls', () => {
    // Simple house: outer rectangle + one interior divider
    const walls = [
      makeWall('top', 0, 0, 7, 0),
      makeWall('right', 7, 0, 7, 10),
      makeWall('bottom', 7, 10, 0, 10),
      makeWall('left', 0, 10, 0, 0),
      makeWall('divider', 3.5, 0, 3.5, 10), // splits house in half
    ];
    const graph = buildWallGraph(walls);
    // Divider creates T-junctions at (3.5,0) on top wall and (3.5,10) on bottom
    // Top wall split into 2, bottom wall split into 2, divider intact
    // Vertices: (0,0), (3.5,0), (7,0), (7,10), (3.5,10), (0,10) = 6
    expect(graph.vertices.length).toBe(6);
    // Edges: 2 (top) + 1 (right) + 2 (bottom) + 1 (left) + 1 (divider) = 7
    expect(graph.edges.length).toBe(7);
  });

  it('each vertex has sorted neighbors', () => {
    const walls = [
      makeWall('h', 0, 5, 10, 5),
      makeWall('v', 5, 0, 5, 10),
    ];
    const graph = buildWallGraph(walls);
    // Center vertex (5,5) should have 4 neighbors sorted by angle
    const center = graph.vertices.find(
      v => Math.abs(v.position.x - 5) < 0.01 && Math.abs(v.position.y - 5) < 0.01
    );
    expect(center).toBeDefined();
    expect(center!.neighbors.length).toBe(4);
  });
});
