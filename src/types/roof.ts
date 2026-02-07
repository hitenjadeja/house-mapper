import type { Point2D, Point3D } from './geometry';
import type { EntityId } from './building';

export type RoofType = 'gable' | 'hip' | 'flat' | 'shed' | 'mansard';

export type RidgeDirection = 'north-south' | 'east-west' | 'custom';

export interface RoofConfig {
  id: EntityId;
  type: RoofType;
  pitchAngle: number;
  overhang: number;
  lowerPitchAngle?: number;
  mansardBreakRatio?: number;
  ridgeDirection: RidgeDirection;
  footprint: Point2D[];
  material: RoofMaterial;
}

export type RoofMaterial = 'shingle' | 'tile' | 'metal' | 'slate' | 'flat-membrane';

export interface RoofFace {
  vertices: Point3D[];
  normal: Point3D;
}

export interface RoofGeometry {
  faces: RoofFace[];
  ridgeLine?: [Point3D, Point3D];
  eavePoints: Point3D[];
}
