import type { Room } from '../../types';
import * as THREE from 'three';

const SLAB_THICKNESS = 0.05;

export function createFloorSlabShape(room: Room): THREE.Shape | null {
  if (room.polygon.length < 3) return null;

  const shape = new THREE.Shape();
  shape.moveTo(room.polygon[0].x, -room.polygon[0].y);
  for (let i = 1; i < room.polygon.length; i++) {
    shape.lineTo(room.polygon[i].x, -room.polygon[i].y);
  }
  shape.closePath();
  return shape;
}

export function getSlabThickness(): number {
  return SLAB_THICKNESS;
}
