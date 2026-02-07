import type { Building } from './building';
import type { RoofConfig } from './roof';
import type { TerrainConfig } from './terrain';
import type { UnitSystem } from './geometry';

export interface ProjectMetadata {
  name: string;
  createdAt: string;
  updatedAt: string;
  version: string;
  unitSystem: UnitSystem;
}

export interface ProjectData {
  metadata: ProjectMetadata;
  building: Building;
  roof: RoofConfig;
  terrain: TerrainConfig;
}
