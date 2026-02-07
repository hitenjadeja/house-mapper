import type { Point3D, RoofType, RidgeDirection, Floor } from '../../types';
import { extractBuildingFootprint } from './roofUtils';
import { generateFlatRoof } from './flatRoof';
import { generateGableRoof } from './gableRoof';
import { generateHipRoof } from './hipRoof';
import { generateShedRoof } from './shedRoof';
import { generateMansardRoof } from './mansardRoof';

export interface RoofMeshData {
  faces: Point3D[][]; // Each face is an array of 3 or 4 vertices
  ridgeLine?: [Point3D, Point3D];
}

export function generateRoof(
  topFloor: Floor,
  roofType: RoofType,
  pitchAngle: number,
  overhang: number,
  ridgeDirection: RidgeDirection,
  lowerPitchAngle: number,
  mansardBreakRatio: number
): RoofMeshData | null {
  const footprint = extractBuildingFootprint(topFloor);
  if (footprint.length < 3) return null;

  // Compute top of building (top floor elevation + wall height)
  const baseHeight = topFloor.elevation + topFloor.wallHeight;
  const direction = ridgeDirection === 'custom' ? 'east-west' : ridgeDirection;

  switch (roofType) {
    case 'flat': {
      const result = generateFlatRoof(footprint, baseHeight, overhang);
      return {
        faces: [result.topVertices, ...result.sideQuads],
      };
    }
    case 'gable': {
      const result = generateGableRoof(footprint, baseHeight, pitchAngle, overhang, direction);
      return {
        faces: [
          result.slopeVerticesLeft,
          result.slopeVerticesRight,
          result.gableEnd1,
          result.gableEnd2,
        ],
        ridgeLine: result.ridgeLine,
      };
    }
    case 'hip': {
      const result = generateHipRoof(footprint, baseHeight, pitchAngle, overhang);
      return {
        faces: result.faces,
        ridgeLine: result.ridgeLine,
      };
    }
    case 'shed': {
      const result = generateShedRoof(footprint, baseHeight, pitchAngle, overhang, direction);
      return {
        faces: [result.slopeVertices],
      };
    }
    case 'mansard': {
      const result = generateMansardRoof(
        footprint,
        baseHeight,
        lowerPitchAngle,
        pitchAngle,
        mansardBreakRatio,
        overhang
      );
      return {
        faces: [...result.lowerFaces, result.upperVertices],
      };
    }
    default:
      return null;
  }
}
