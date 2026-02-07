import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { devtools } from 'zustand/middleware';
import { createBuildingSlice, type BuildingSlice } from './buildingSlice';
import { createTerrainSlice, type TerrainSlice } from './terrainSlice';
import { createRoofSlice, type RoofSlice } from './roofSlice';
import { createCameraSlice, type CameraSlice } from './cameraSlice';
import { createUISlice, type UISlice } from './uiSlice';
import { createProjectSlice, type ProjectSlice } from './projectSlice';

export type StoreState = BuildingSlice & TerrainSlice & RoofSlice & CameraSlice & UISlice & ProjectSlice;

export const useStore = create<StoreState>()(
  devtools(
    immer((...args) => ({
      ...createBuildingSlice(...args),
      ...createTerrainSlice(...args),
      ...createRoofSlice(...args),
      ...createCameraSlice(...args),
      ...createUISlice(...args),
      ...createProjectSlice(...args),
    })),
    { name: 'house-mapper' }
  )
);
