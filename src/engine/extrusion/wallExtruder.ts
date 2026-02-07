import type { Wall } from '../../types';

export interface WallMeshParams {
  position: [number, number, number];
  rotation: [number, number, number];
  dimensions: [number, number, number]; // width (along wall), height, depth (thickness)
  length: number;
}

export function extrudeWall(wall: Wall, baseElevation: number): WallMeshParams {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  const centerX = (wall.start.x + wall.end.x) / 2;
  const centerZ = (wall.start.y + wall.end.y) / 2;
  const centerY = baseElevation + wall.height / 2;

  return {
    position: [centerX, centerY, centerZ],
    rotation: [0, -angle, 0],
    dimensions: [length, wall.height, wall.thickness],
    length,
  };
}
