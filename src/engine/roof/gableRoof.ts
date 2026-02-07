import type { Point2D, Point3D } from '../../types';
import { polygonBounds, ensureCounterClockwise } from '../geometry/polygon';
import { point2Dto3D, offsetPolygon } from './roofUtils';

export interface GableRoofResult {
  slopeVerticesLeft: Point3D[];
  slopeVerticesRight: Point3D[];
  gableEnd1: Point3D[];
  gableEnd2: Point3D[];
  ridgeLine: [Point3D, Point3D];
}

export function generateGableRoof(
  footprint: Point2D[],
  baseHeight: number,
  pitchAngle: number,
  overhang: number,
  ridgeDirection: 'north-south' | 'east-west' | 'custom'
): GableRoofResult {
  const expanded = overhang > 0 ? offsetPolygon(footprint, overhang) : footprint;
  const bounds = polygonBounds(expanded);

  const isEW = ridgeDirection === 'east-west';
  const span = isEW
    ? bounds.max.y - bounds.min.y
    : bounds.max.x - bounds.min.x;
  const ridgeHeight = (span / 2) * Math.tan((pitchAngle * Math.PI) / 180);
  const peakY = baseHeight + ridgeHeight;

  let ridgeStart: Point2D, ridgeEnd: Point2D;
  let eaveLeft: Point2D[], eaveRight: Point2D[];

  if (isEW) {
    // Ridge runs east-west (along X axis), slopes face north and south
    const midY = (bounds.min.y + bounds.max.y) / 2;
    ridgeStart = { x: bounds.min.x, y: midY };
    ridgeEnd = { x: bounds.max.x, y: midY };
    eaveLeft = [
      { x: bounds.min.x, y: bounds.min.y },
      { x: bounds.max.x, y: bounds.min.y },
    ];
    eaveRight = [
      { x: bounds.max.x, y: bounds.max.y },
      { x: bounds.min.x, y: bounds.max.y },
    ];
  } else {
    // Ridge runs north-south (along Z/Y axis), slopes face east and west
    const midX = (bounds.min.x + bounds.max.x) / 2;
    ridgeStart = { x: midX, y: bounds.min.y };
    ridgeEnd = { x: midX, y: bounds.max.y };
    eaveLeft = [
      { x: bounds.min.x, y: bounds.min.y },
      { x: bounds.min.x, y: bounds.max.y },
    ];
    eaveRight = [
      { x: bounds.max.x, y: bounds.max.y },
      { x: bounds.max.x, y: bounds.min.y },
    ];
  }

  const ridgeLine: [Point3D, Point3D] = [
    point2Dto3D(ridgeStart, peakY),
    point2Dto3D(ridgeEnd, peakY),
  ];

  const slopeVerticesLeft = [
    point2Dto3D(eaveLeft[0], baseHeight),
    point2Dto3D(eaveLeft[1], baseHeight),
    point2Dto3D(ridgeEnd, peakY),
    point2Dto3D(ridgeStart, peakY),
  ];

  const slopeVerticesRight = [
    point2Dto3D(eaveRight[0], baseHeight),
    point2Dto3D(eaveRight[1], baseHeight),
    point2Dto3D(ridgeStart, peakY),
    point2Dto3D(ridgeEnd, peakY),
  ];

  // Gable ends (triangles)
  const gableEnd1 = isEW
    ? [
        point2Dto3D({ x: bounds.min.x, y: bounds.min.y }, baseHeight),
        point2Dto3D({ x: bounds.min.x, y: bounds.max.y }, baseHeight),
        point2Dto3D(ridgeStart, peakY),
      ]
    : [
        point2Dto3D({ x: bounds.min.x, y: bounds.min.y }, baseHeight),
        point2Dto3D({ x: bounds.max.x, y: bounds.min.y }, baseHeight),
        point2Dto3D(ridgeStart, peakY),
      ];

  const gableEnd2 = isEW
    ? [
        point2Dto3D({ x: bounds.max.x, y: bounds.min.y }, baseHeight),
        point2Dto3D({ x: bounds.max.x, y: bounds.max.y }, baseHeight),
        point2Dto3D(ridgeEnd, peakY),
      ]
    : [
        point2Dto3D({ x: bounds.min.x, y: bounds.max.y }, baseHeight),
        point2Dto3D({ x: bounds.max.x, y: bounds.max.y }, baseHeight),
        point2Dto3D(ridgeEnd, peakY),
      ];

  return {
    slopeVerticesLeft,
    slopeVerticesRight,
    gableEnd1,
    gableEnd2,
    ridgeLine,
  };
}
