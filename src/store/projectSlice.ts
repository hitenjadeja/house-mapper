import type { StateCreator } from 'zustand';
import type { UnitSystem } from '../types';

export interface ProjectSlice {
  projectName: string;
  unitSystem: UnitSystem;
  createdAt: string;
  updatedAt: string;

  setProjectName: (name: string) => void;
  setUnitSystem: (system: UnitSystem) => void;
  touchUpdatedAt: () => void;
}

export const createProjectSlice: StateCreator<ProjectSlice, [['zustand/immer', never]]> = (set) => ({
  projectName: 'My House',
  unitSystem: 'metric',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),

  setProjectName: (name) => set((state) => {
    state.projectName = name;
    state.updatedAt = new Date().toISOString();
  }),

  setUnitSystem: (system) => set((state) => {
    state.unitSystem = system;
    state.updatedAt = new Date().toISOString();
  }),

  touchUpdatedAt: () => set((state) => {
    state.updatedAt = new Date().toISOString();
  }),
});
