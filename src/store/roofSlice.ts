import type { StateCreator } from 'zustand';
import type { RoofType, RidgeDirection, RoofMaterial } from '../types';
import { DEFAULT_ROOF_PITCH, DEFAULT_ROOF_OVERHANG } from '../utils/constants';

export interface RoofSlice {
  roofType: RoofType;
  pitchAngle: number;
  overhang: number;
  ridgeDirection: RidgeDirection;
  roofMaterial: RoofMaterial;
  lowerPitchAngle: number;
  mansardBreakRatio: number;

  setRoofType: (type: RoofType) => void;
  setPitchAngle: (degrees: number) => void;
  setOverhang: (meters: number) => void;
  setRidgeDirection: (direction: RidgeDirection) => void;
  setRoofMaterial: (material: RoofMaterial) => void;
  setLowerPitchAngle: (degrees: number) => void;
  setMansardBreakRatio: (ratio: number) => void;
}

export const createRoofSlice: StateCreator<RoofSlice, [['zustand/immer', never]]> = (set) => ({
  roofType: 'gable',
  pitchAngle: DEFAULT_ROOF_PITCH,
  overhang: DEFAULT_ROOF_OVERHANG,
  ridgeDirection: 'east-west',
  roofMaterial: 'shingle',
  lowerPitchAngle: 70,
  mansardBreakRatio: 0.6,

  setRoofType: (type) => set((state) => { state.roofType = type; }),
  setPitchAngle: (degrees) => set((state) => { state.pitchAngle = degrees; }),
  setOverhang: (meters) => set((state) => { state.overhang = meters; }),
  setRidgeDirection: (direction) => set((state) => { state.ridgeDirection = direction; }),
  setRoofMaterial: (material) => set((state) => { state.roofMaterial = material; }),
  setLowerPitchAngle: (degrees) => set((state) => { state.lowerPitchAngle = degrees; }),
  setMansardBreakRatio: (ratio) => set((state) => { state.mansardBreakRatio = ratio; }),
});
