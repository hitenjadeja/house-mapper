import type { Point2D } from './geometry';

export type EntityId = string;

export interface Wall {
  id: EntityId;
  floorId: EntityId;
  start: Point2D;
  end: Point2D;
  thickness: number;
  height: number;
  material: WallMaterial;
  openings: EntityId[];
}

export type WallMaterial = 'drywall' | 'brick' | 'concrete' | 'wood' | 'glass';

export type OpeningType = 'door' | 'window';

export type DoorStyle = 'single' | 'double' | 'sliding' | 'french' | 'pocket';

export type WindowStyle = 'single-hung' | 'double-hung' | 'casement' | 'fixed' | 'sliding';

export interface Opening {
  id: EntityId;
  wallId: EntityId;
  type: OpeningType;
  positionOnWall: number;
  width: number;
  height: number;
  sillHeight: number;
  style: DoorStyle | WindowStyle;
}

export interface Room {
  id: EntityId;
  floorId: EntityId;
  name: string;
  wallIds: EntityId[];
  polygon: Point2D[];
  area: number;
  floorMaterial: string;
  color: string;
}

export interface Floor {
  id: EntityId;
  name: string;
  level: number;
  wallHeight: number;
  elevation: number;
  walls: Wall[];
  openings: Opening[];
  rooms: Room[];
}

export interface Building {
  id: EntityId;
  floors: Floor[];
  activeFloorId: EntityId;
}
