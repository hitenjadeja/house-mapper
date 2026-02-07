import type { Point2D, Point3D } from '../../types';
import { polygonBounds } from '../geometry/polygon';
import { point2Dto3D, offsetPolygon } from './roofUtils';

export interface ShedRoofResult {
  slopeVertices: Point3D[];
}

export function generateShedRoof(
  footprint: Point2D[],
  baseHeight: number,
  pitchAngle: number,
  overhang: number,
  ridgeDirection: 'north-south' | 'east-west' | 'custom'
): ShedRoofResult {
  const expanded = overhang > 0 ? offsetPolygon(footprint, overhang) : footprint;
  const bounds = polygonBounds(expanded);

  const isEW = ridgeDirection === 'east-west';
  const span = isEW
    ? bounds.max.y - bounds.min.y
    : bounds.max.x - bounds.min.x;
  const rise = span * Math.tan((pitchAngle * Math.PI) / 180);

  const lowY = baseHeight;
  const highY = baseHeight + rise;

  let slopeVertices: Point3D[];

  if (isEW) {
    slopeVertices = [
      point2Dto3D({ x: bounds.min.x, y: bounds.min.y }, lowY),
      point2Dto3D({ x: bounds.max.x, y: bounds.min.y }, lowY),
      point2Dto3D({ x: bounds.max.x, y: bounds.max.y }, highY),
      point2Dto3D({ x: bounds.min.x, y: bounds.max.y }, highY),
    ];
  } else {
    slopeVertices = [
      point2Dto3D({ x: bounds.min.x, y: bounds.min.y }, lowY),
      point2Dto3D({ x: bounds.min.x, y: bounds.max.y }, lowY),
      point2Dto3D({ x: bounds.max.x, y: bounds.max.y }, highY),
      point2Dto3D({ x: bounds.max.x, y: bounds.min.y }, highY),
    ];
  }

  return { slopeVertices };
}
