import type { Point2D, Point3D } from '../../types';
import { polygonBounds } from '../geometry/polygon';
import { point2Dto3D, offsetPolygon } from './roofUtils';

export interface MansardRoofResult {
  lowerFaces: Point3D[][]; // Steep lower panels
  upperVertices: Point3D[]; // Flat or shallow upper surface
}

export function generateMansardRoof(
  footprint: Point2D[],
  baseHeight: number,
  lowerPitchAngle: number,
  upperPitchAngle: number,
  breakRatio: number,
  overhang: number
): MansardRoofResult {
  const expanded = overhang > 0 ? offsetPolygon(footprint, overhang) : footprint;
  const bounds = polygonBounds(expanded);

  const width = bounds.max.x - bounds.min.x;
  const depth = bounds.max.y - bounds.min.y;
  const shortSide = Math.min(width, depth);

  const totalHeight = (shortSide / 2) * Math.tan((lowerPitchAngle * Math.PI) / 180) * breakRatio;
  const breakHeight = baseHeight + totalHeight;

  const insetDist = totalHeight / Math.tan((lowerPitchAngle * Math.PI) / 180);
  const insetPolygon = offsetPolygon(expanded, -insetDist);
  const insetBounds = polygonBounds(insetPolygon);

  // Lower steep faces (4 trapezoids)
  const c0 = { x: bounds.min.x, y: bounds.min.y };
  const c1 = { x: bounds.max.x, y: bounds.min.y };
  const c2 = { x: bounds.max.x, y: bounds.max.y };
  const c3 = { x: bounds.min.x, y: bounds.max.y };

  const i0 = { x: insetBounds.min.x, y: insetBounds.min.y };
  const i1 = { x: insetBounds.max.x, y: insetBounds.min.y };
  const i2 = { x: insetBounds.max.x, y: insetBounds.max.y };
  const i3 = { x: insetBounds.min.x, y: insetBounds.max.y };

  const lowerFaces: Point3D[][] = [
    // Front (south)
    [point2Dto3D(c0, baseHeight), point2Dto3D(c1, baseHeight), point2Dto3D(i1, breakHeight), point2Dto3D(i0, breakHeight)],
    // Back (north)
    [point2Dto3D(c2, baseHeight), point2Dto3D(c3, baseHeight), point2Dto3D(i3, breakHeight), point2Dto3D(i2, breakHeight)],
    // Left (west)
    [point2Dto3D(c3, baseHeight), point2Dto3D(c0, baseHeight), point2Dto3D(i0, breakHeight), point2Dto3D(i3, breakHeight)],
    // Right (east)
    [point2Dto3D(c1, baseHeight), point2Dto3D(c2, baseHeight), point2Dto3D(i2, breakHeight), point2Dto3D(i1, breakHeight)],
  ];

  // Upper flat surface
  const upperVertices = [
    point2Dto3D(i0, breakHeight),
    point2Dto3D(i1, breakHeight),
    point2Dto3D(i2, breakHeight),
    point2Dto3D(i3, breakHeight),
  ];

  return { lowerFaces, upperVertices };
}
