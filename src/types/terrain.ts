import type { Point2D } from './geometry';
import type { EntityId } from './building';

export interface LotVertex {
  id: EntityId;
  position: Point2D;
}

export interface LotShape {
  id: EntityId;
  vertices: LotVertex[];
  area: number;
}

export interface ElevationPoint {
  position: Point2D;
  elevation: number;
}

export interface TerrainConfig {
  lotShape: LotShape | null;
  elevationPoints: ElevationPoint[];
  showGrid: boolean;
  material: 'grass' | 'dirt' | 'concrete' | 'gravel';
}
