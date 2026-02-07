import type { Floor } from '../../types';

export function computeFloorElevation(floors: Floor[], floorId: string): number {
  const sorted = [...floors].sort((a, b) => a.level - b.level);
  let elevation = 0;
  for (const floor of sorted) {
    if (floor.id === floorId) return elevation;
    elevation += floor.wallHeight;
  }
  return elevation;
}

export function computeAllElevations(floors: Floor[]): Map<string, number> {
  const sorted = [...floors].sort((a, b) => a.level - b.level);
  const elevations = new Map<string, number>();
  let elevation = 0;
  for (const floor of sorted) {
    elevations.set(floor.id, elevation);
    elevation += floor.wallHeight;
  }
  return elevations;
}
