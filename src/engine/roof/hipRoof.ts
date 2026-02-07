import type { Point2D, Point3D } from '../../types';
import { polygonBounds } from '../geometry/polygon';
import { point2Dto3D, offsetPolygon } from './roofUtils';

export interface HipRoofResult {
  faces: Point3D[][];
  ridgeLine: [Point3D, Point3D];
}

export function generateHipRoof(
  footprint: Point2D[],
  baseHeight: number,
  pitchAngle: number,
  overhang: number
): HipRoofResult {
  const expanded = overhang > 0 ? offsetPolygon(footprint, overhang) : footprint;
  const bounds = polygonBounds(expanded);

  const width = bounds.max.x - bounds.min.x;
  const depth = bounds.max.y - bounds.min.y;
  const shortSide = Math.min(width, depth);
  const ridgeHeight = (shortSide / 2) * Math.tan((pitchAngle * Math.PI) / 180);
  const peakY = baseHeight + ridgeHeight;

  const inset = shortSide / 2;

  // 4 corners at base
  const c0 = { x: bounds.min.x, y: bounds.min.y };
  const c1 = { x: bounds.max.x, y: bounds.min.y };
  const c2 = { x: bounds.max.x, y: bounds.max.y };
  const c3 = { x: bounds.min.x, y: bounds.max.y };

  let ridgeStart: Point2D, ridgeEnd: Point2D;
  const faces: Point3D[][] = [];

  if (width > depth) {
    // Ridge runs along X (east-west)
    ridgeStart = { x: bounds.min.x + inset, y: (bounds.min.y + bounds.max.y) / 2 };
    ridgeEnd = { x: bounds.max.x - inset, y: (bounds.min.y + bounds.max.y) / 2 };

    // Front slope (south)
    faces.push([
      point2Dto3D(c0, baseHeight),
      point2Dto3D(c1, baseHeight),
      point2Dto3D(ridgeEnd, peakY),
      point2Dto3D(ridgeStart, peakY),
    ]);
    // Back slope (north)
    faces.push([
      point2Dto3D(c2, baseHeight),
      point2Dto3D(c3, baseHeight),
      point2Dto3D(ridgeStart, peakY),
      point2Dto3D(ridgeEnd, peakY),
    ]);
    // Left hip (west triangle)
    faces.push([
      point2Dto3D(c3, baseHeight),
      point2Dto3D(c0, baseHeight),
      point2Dto3D(ridgeStart, peakY),
    ]);
    // Right hip (east triangle)
    faces.push([
      point2Dto3D(c1, baseHeight),
      point2Dto3D(c2, baseHeight),
      point2Dto3D(ridgeEnd, peakY),
    ]);
  } else {
    // Ridge runs along Y (north-south)
    ridgeStart = { x: (bounds.min.x + bounds.max.x) / 2, y: bounds.min.y + inset };
    ridgeEnd = { x: (bounds.min.x + bounds.max.x) / 2, y: bounds.max.y - inset };

    // Left slope (west)
    faces.push([
      point2Dto3D(c3, baseHeight),
      point2Dto3D(c0, baseHeight),
      point2Dto3D(ridgeStart, peakY),
      point2Dto3D(ridgeEnd, peakY),
    ]);
    // Right slope (east)
    faces.push([
      point2Dto3D(c1, baseHeight),
      point2Dto3D(c2, baseHeight),
      point2Dto3D(ridgeEnd, peakY),
      point2Dto3D(ridgeStart, peakY),
    ]);
    // Front hip (south triangle)
    faces.push([
      point2Dto3D(c0, baseHeight),
      point2Dto3D(c1, baseHeight),
      point2Dto3D(ridgeStart, peakY),
    ]);
    // Back hip (north triangle)
    faces.push([
      point2Dto3D(c2, baseHeight),
      point2Dto3D(c3, baseHeight),
      point2Dto3D(ridgeEnd, peakY),
    ]);
  }

  return {
    faces,
    ridgeLine: [point2Dto3D(ridgeStart, peakY), point2Dto3D(ridgeEnd, peakY)],
  };
}
