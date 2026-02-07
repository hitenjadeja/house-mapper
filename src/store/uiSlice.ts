import type { StateCreator } from 'zustand';
import type { ToolMode, SelectionState, PanelView, EntityId, Point2D } from '../types';
import { DEFAULT_GRID_SIZE } from '../utils/constants';

export interface UISlice {
  activeTool: ToolMode;
  selection: SelectionState;
  activePanelView: PanelView;
  isDrawing: boolean;
  drawingStartPoint: Point2D | null;
  hoveredEntityId: EntityId | null;
  showMeasurements: boolean;
  snapToGrid: boolean;
  gridSize: number;
  cursorPosition: Point2D | null;

  setActiveTool: (tool: ToolMode) => void;
  setSelection: (selection: SelectionState) => void;
  clearSelection: () => void;
  setActivePanelView: (view: PanelView) => void;
  setIsDrawing: (drawing: boolean) => void;
  setDrawingStartPoint: (point: Point2D | null) => void;
  setHoveredEntityId: (id: EntityId | null) => void;
  setCursorPosition: (pos: Point2D | null) => void;
  toggleMeasurements: () => void;
  toggleSnapToGrid: () => void;
  setGridSize: (size: number) => void;
}

export const createUISlice: StateCreator<UISlice, [['zustand/immer', never]]> = (set) => ({
  activeTool: 'select',
  selection: { type: null, entityId: null },
  activePanelView: 'properties',
  isDrawing: false,
  drawingStartPoint: null,
  hoveredEntityId: null,
  showMeasurements: true,
  snapToGrid: true,
  gridSize: DEFAULT_GRID_SIZE,
  cursorPosition: null,

  setActiveTool: (tool) => set((state) => {
    state.activeTool = tool;
    state.isDrawing = false;
    state.drawingStartPoint = null;
  }),

  setSelection: (selection) => set((state) => {
    state.selection = selection;
    state.activePanelView = 'properties';
  }),

  clearSelection: () => set((state) => {
    state.selection = { type: null, entityId: null };
  }),

  setActivePanelView: (view) => set((state) => { state.activePanelView = view; }),
  setIsDrawing: (drawing) => set((state) => { state.isDrawing = drawing; }),
  setDrawingStartPoint: (point) => set((state) => { state.drawingStartPoint = point; }),
  setHoveredEntityId: (id) => set((state) => { state.hoveredEntityId = id; }),
  setCursorPosition: (pos) => set((state) => { state.cursorPosition = pos; }),
  toggleMeasurements: () => set((state) => { state.showMeasurements = !state.showMeasurements; }),
  toggleSnapToGrid: () => set((state) => { state.snapToGrid = !state.snapToGrid; }),
  setGridSize: (size) => set((state) => { state.gridSize = size; }),
});
