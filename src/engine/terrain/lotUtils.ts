import type { Point2D } from '../../types';
import { polygonArea } from '../geometry/polygon';

export function computeLotArea(vertices: Point2D[]): number {
  if (vertices.length < 3) return 0;
  return polygonArea(vertices);
}
