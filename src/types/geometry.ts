export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface BoundingBox2D {
  min: Point2D;
  max: Point2D;
}

export interface LineSegment2D {
  start: Point2D;
  end: Point2D;
}

export type UnitSystem = 'metric' | 'imperial';
