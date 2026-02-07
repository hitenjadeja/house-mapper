import type { Point2D, Wall } from '../../types';
import { pointsEqual, angle } from '../geometry/point';
import { lineSegmentIntersection } from '../geometry/line';

export interface GraphVertex {
  id: number;
  position: Point2D;
  edges: number[]; // indices into edges array
  neighbors: number[]; // sorted by angle
}

export interface GraphEdge {
  id: number;
  v1: number; // vertex index
  v2: number; // vertex index
  wallId: string;
}

export interface PlanarGraph {
  vertices: GraphVertex[];
  edges: GraphEdge[];
}

export function buildWallGraph(walls: Wall[], epsilon = 0.01): PlanarGraph {
  const vertices: GraphVertex[] = [];
  const edges: GraphEdge[] = [];

  // Helper: find or create vertex at position
  function findOrCreateVertex(pos: Point2D): number {
    for (let i = 0; i < vertices.length; i++) {
      if (pointsEqual(vertices[i].position, pos, epsilon)) return i;
    }
    const idx = vertices.length;
    vertices.push({ id: idx, position: { ...pos }, edges: [], neighbors: [] });
    return idx;
  }

  // Step 1: Collect all points where walls intersect or meet
  // Split walls at intersection points
  interface WallSegment {
    start: Point2D;
    end: Point2D;
    wallId: string;
  }

  let segments: WallSegment[] = walls.map((w) => ({
    start: { ...w.start },
    end: { ...w.end },
    wallId: w.id,
  }));

  // Find all intersection points and split segments
  let changed = true;
  while (changed) {
    changed = false;
    const newSegments: WallSegment[] = [];

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      let wasSplit = false;

      for (let j = 0; j < segments.length; j++) {
        if (i === j) continue;
        const result = lineSegmentIntersection(
          { start: seg.start, end: seg.end },
          { start: segments[j].start, end: segments[j].end }
        );

        if (result && result.t1 > epsilon && result.t1 < 1 - epsilon) {
          // Split segment i at intersection point
          newSegments.push({
            start: seg.start,
            end: { ...result.point },
            wallId: seg.wallId,
          });
          newSegments.push({
            start: { ...result.point },
            end: seg.end,
            wallId: seg.wallId,
          });
          wasSplit = true;
          changed = true;
          break;
        }
      }

      if (!wasSplit) {
        newSegments.push(seg);
      }
    }
    segments = newSegments;
  }

  // Step 2: Build vertices and edges from segments
  for (const seg of segments) {
    const v1 = findOrCreateVertex(seg.start);
    const v2 = findOrCreateVertex(seg.end);
    if (v1 === v2) continue;

    const edgeIdx = edges.length;
    edges.push({ id: edgeIdx, v1, v2, wallId: seg.wallId });
    vertices[v1].edges.push(edgeIdx);
    vertices[v2].edges.push(edgeIdx);
  }

  // Step 3: Sort neighbors by angle for each vertex
  for (const vertex of vertices) {
    const neighborSet = new Set<number>();
    for (const edgeIdx of vertex.edges) {
      const edge = edges[edgeIdx];
      const other = edge.v1 === vertex.id ? edge.v2 : edge.v1;
      neighborSet.add(other);
    }
    vertex.neighbors = [...neighborSet].sort((a, b) => {
      const angleA = angle(vertex.position, vertices[a].position);
      const angleB = angle(vertex.position, vertices[b].position);
      return angleA - angleB;
    });
  }

  return { vertices, edges };
}
