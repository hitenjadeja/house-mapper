import type { Point2D, Point3D } from '../../types';
import { point2Dto3D, offsetPolygon } from './roofUtils';

export interface FlatRoofResult {
  topVertices: Point3D[];
  sideQuads: [Point3D, Point3D, Point3D, Point3D][];
}

export function generateFlatRoof(
  footprint: Point2D[],
  baseHeight: number,
  overhang: number,
  parapetHeight = 0.3
): FlatRoofResult {
  const expanded = overhang > 0 ? offsetPolygon(footprint, overhang) : footprint;
  const topY = baseHeight + parapetHeight;

  const topVertices = expanded.map((p) => point2Dto3D(p, topY));

  const sideQuads: [Point3D, Point3D, Point3D, Point3D][] = [];
  for (let i = 0; i < expanded.length; i++) {
    const j = (i + 1) % expanded.length;
    sideQuads.push([
      point2Dto3D(expanded[i], baseHeight),
      point2Dto3D(expanded[j], baseHeight),
      point2Dto3D(expanded[j], topY),
      point2Dto3D(expanded[i], topY),
    ]);
  }

  return { topVertices, sideQuads };
}
