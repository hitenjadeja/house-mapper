import type { EntityId } from './building';

export type ToolMode =
  | 'select'
  | 'draw-wall'
  | 'draw-lot'
  | 'place-door'
  | 'place-window'
  | 'pan'
  | 'measure';

export type ViewMode = '2d' | '3d';

export type View3DMode = 'orbit' | 'dollhouse' | 'walkthrough';

export interface SelectionState {
  type: 'wall' | 'opening' | 'room' | 'floor' | 'lot-vertex' | 'roof' | null;
  entityId: EntityId | null;
}

export type PanelView =
  | 'properties'
  | 'floors'
  | 'roof'
  | 'terrain'
  | 'project';
