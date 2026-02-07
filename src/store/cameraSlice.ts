import type { StateCreator } from 'zustand';
import type { Point3D, ViewMode, View3DMode } from '../types';
import { CAMERA_2D_HEIGHT, CAMERA_3D_DISTANCE } from '../utils/constants';

export interface CameraSlice {
  viewMode: ViewMode;
  view3DMode: View3DMode;
  cameraPosition: Point3D;
  cameraTarget: Point3D;
  zoomLevel2D: number;

  setViewMode: (mode: ViewMode) => void;
  setView3DMode: (mode: View3DMode) => void;
  setCameraPosition: (pos: Point3D) => void;
  setCameraTarget: (target: Point3D) => void;
  setZoomLevel2D: (zoom: number) => void;
  resetCamera: () => void;
}

export const createCameraSlice: StateCreator<CameraSlice, [['zustand/immer', never]]> = (set) => ({
  viewMode: '2d',
  view3DMode: 'orbit',
  cameraPosition: { x: 0, y: CAMERA_2D_HEIGHT, z: 0 },
  cameraTarget: { x: 0, y: 0, z: 0 },
  zoomLevel2D: 30,

  setViewMode: (mode) => set((state) => {
    state.viewMode = mode;
    if (mode === '2d') {
      state.cameraPosition = { x: 0, y: CAMERA_2D_HEIGHT, z: 0 };
    } else {
      state.cameraPosition = {
        x: CAMERA_3D_DISTANCE,
        y: CAMERA_3D_DISTANCE * 0.8,
        z: CAMERA_3D_DISTANCE,
      };
    }
    state.cameraTarget = { x: 0, y: 0, z: 0 };
  }),

  setView3DMode: (mode) => set((state) => { state.view3DMode = mode; }),
  setCameraPosition: (pos) => set((state) => { state.cameraPosition = pos; }),
  setCameraTarget: (target) => set((state) => { state.cameraTarget = target; }),
  setZoomLevel2D: (zoom) => set((state) => { state.zoomLevel2D = zoom; }),

  resetCamera: () => set((state) => {
    state.cameraTarget = { x: 0, y: 0, z: 0 };
    if (state.viewMode === '2d') {
      state.cameraPosition = { x: 0, y: CAMERA_2D_HEIGHT, z: 0 };
      state.zoomLevel2D = 30;
    } else {
      state.cameraPosition = {
        x: CAMERA_3D_DISTANCE,
        y: CAMERA_3D_DISTANCE * 0.8,
        z: CAMERA_3D_DISTANCE,
      };
    }
  }),
});
