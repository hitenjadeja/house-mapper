import type { Point2D, Room, Wall, EntityId } from '../../types';
import { buildWallGraph, type PlanarGraph } from './wallGraph';
import { signedArea, polygonArea } from '../geometry/polygon';
import { angle } from '../geometry/point';
import { generateId } from '../../utils/idGenerator';
import { getRoomColor } from '../../utils/colors';

export function detectRooms(walls: Wall[], floorId: EntityId): Room[] {
  if (walls.length < 3) return [];

  const graph = buildWallGraph(walls);
  if (graph.vertices.length < 3) return [];

  const faces = findMinimalFaces(graph);

  return faces.map((polygon, index) => {
    const area = polygonArea(polygon);
    if (area < 0.1) return null;

    return {
      id: generateId(),
      floorId,
      name: `Room ${index + 1}`,
      wallIds: findWallIdsForPolygon(polygon, walls),
      polygon,
      area,
      floorMaterial: 'hardwood',
      color: getRoomColor(index),
    };
  }).filter((r): r is Room => r !== null);
}

function findMinimalFaces(graph: PlanarGraph): Point2D[][] {
  const visited = new Set<string>();
  const faces: Point2D[][] = [];

  for (const vertex of graph.vertices) {
    for (const neighbor of vertex.neighbors) {
      const edgeKey = `${vertex.id}->${neighbor}`;
      if (visited.has(edgeKey)) continue;

      const face = traceFace(graph, vertex.id, neighbor, visited);
      if (face) {
        const polygon = face.map((idx) => graph.vertices[idx].position);
        const area = signedArea(polygon);
        // Only keep counter-clockwise faces (positive area = interior rooms)
        if (area > 0.1) {
          faces.push(polygon);
        }
      }
    }
  }

  return faces;
}

function traceFace(
  graph: PlanarGraph,
  startVertex: number,
  startNext: number,
  visited: Set<string>
): number[] | null {
  const face: number[] = [];
  let current = startVertex;
  let next = startNext;
  let maxSteps = graph.vertices.length + 2;

  do {
    face.push(current);
    visited.add(`${current}->${next}`);

    // At 'next', find the edge turning most left from direction (next <- current)
    const incomingAngle = angle(graph.vertices[next].position, graph.vertices[current].position);
    const neighbors = graph.vertices[next].neighbors;

    if (neighbors.length === 0) return null;

    // Find the neighbor with the next angle counter-clockwise after incomingAngle
    let bestNeighbor = -1;
    let bestAngleDiff = Infinity;

    for (const n of neighbors) {
      if (n === current && neighbors.length > 1) {
        // Prefer not going back, unless it's the only option
        continue;
      }
      const outAngle = angle(graph.vertices[next].position, graph.vertices[n].position);
      let diff = outAngle - incomingAngle;
      // Normalize to (0, 2*PI)
      while (diff <= 0) diff += 2 * Math.PI;
      if (diff < bestAngleDiff) {
        bestAngleDiff = diff;
        bestNeighbor = n;
      }
    }

    if (bestNeighbor === -1) {
      // Fallback: go back
      bestNeighbor = current;
    }

    current = next;
    next = bestNeighbor;
    maxSteps--;

    if (maxSteps <= 0) return null;
  } while (current !== startVertex || next !== startNext);

  return face.length >= 3 ? face : null;
}

function findWallIdsForPolygon(polygon: Point2D[], walls: Wall[]): string[] {
  const wallIds = new Set<string>();
  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    const edgeStart = polygon[i];
    const edgeEnd = polygon[j];
    for (const wall of walls) {
      if (isEdgeOnWall(edgeStart, edgeEnd, wall)) {
        wallIds.add(wall.id);
      }
    }
  }
  return [...wallIds];
}

function isEdgeOnWall(edgeStart: Point2D, edgeEnd: Point2D, wall: Wall): boolean {
  const epsilon = 0.05;
  const edgeMid = {
    x: (edgeStart.x + edgeEnd.x) / 2,
    y: (edgeStart.y + edgeEnd.y) / 2,
  };

  // Check if edge midpoint lies on the wall segment
  const wallDx = wall.end.x - wall.start.x;
  const wallDy = wall.end.y - wall.start.y;
  const wallLen = Math.sqrt(wallDx * wallDx + wallDy * wallDy);
  if (wallLen < epsilon) return false;

  const t =
    ((edgeMid.x - wall.start.x) * wallDx + (edgeMid.y - wall.start.y) * wallDy) /
    (wallLen * wallLen);
  if (t < -epsilon || t > 1 + epsilon) return false;

  const projX = wall.start.x + t * wallDx;
  const projY = wall.start.y + t * wallDy;
  const dist = Math.sqrt((edgeMid.x - projX) ** 2 + (edgeMid.y - projY) ** 2);

  return dist < epsilon;
}
