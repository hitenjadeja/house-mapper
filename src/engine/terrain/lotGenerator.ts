import type { Point2D } from '../../types';
import * as THREE from 'three';

export function createLotShape(vertices: Point2D[]): THREE.Shape | null {
  if (vertices.length < 3) return null;

  const shape = new THREE.Shape();
  shape.moveTo(vertices[0].x, vertices[0].y);
  for (let i = 1; i < vertices.length; i++) {
    shape.lineTo(vertices[i].x, vertices[i].y);
  }
  shape.closePath();
  return shape;
}

export function createLotGeometry(vertices: Point2D[]): THREE.ShapeGeometry | null {
  const shape = createLotShape(vertices);
  if (!shape) return null;

  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}
