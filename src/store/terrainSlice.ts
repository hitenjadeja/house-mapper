import type { StateCreator } from 'zustand';
import type { Point2D, LotVertex, ElevationPoint, EntityId } from '../types';
import { generateId } from '../utils/idGenerator';

export interface TerrainSlice {
  lotVertices: LotVertex[];
  elevationPoints: ElevationPoint[];
  terrainMaterial: 'grass' | 'dirt' | 'concrete' | 'gravel';
  showTerrainGrid: boolean;

  addLotVertex: (position: Point2D) => EntityId;
  updateLotVertex: (vertexId: EntityId, position: Point2D) => void;
  removeLotVertex: (vertexId: EntityId) => void;
  setLotVertices: (vertices: Point2D[]) => void;
  setTerrainMaterial: (material: 'grass' | 'dirt' | 'concrete' | 'gravel') => void;
  toggleTerrainGrid: () => void;
  clearLot: () => void;

  getLotPolygon: () => Point2D[];
  getLotArea: () => number;
}

export const createTerrainSlice: StateCreator<TerrainSlice, [['zustand/immer', never]]> = (set, get) => ({
  lotVertices: [],
  elevationPoints: [],
  terrainMaterial: 'grass',
  showTerrainGrid: false,

  addLotVertex: (position) => {
    const id = generateId();
    set((state) => {
      state.lotVertices.push({ id, position: { ...position } });
    });
    return id;
  },

  updateLotVertex: (vertexId, position) => set((state) => {
    const vertex = state.lotVertices.find(v => v.id === vertexId);
    if (vertex) vertex.position = { ...position };
  }),

  removeLotVertex: (vertexId) => set((state) => {
    state.lotVertices = state.lotVertices.filter(v => v.id !== vertexId);
  }),

  setLotVertices: (vertices) => set((state) => {
    state.lotVertices = vertices.map(pos => ({
      id: generateId(),
      position: { ...pos },
    }));
  }),

  setTerrainMaterial: (material) => set((state) => {
    state.terrainMaterial = material;
  }),

  toggleTerrainGrid: () => set((state) => {
    state.showTerrainGrid = !state.showTerrainGrid;
  }),

  clearLot: () => set((state) => {
    state.lotVertices = [];
  }),

  getLotPolygon: () => get().lotVertices.map(v => v.position),

  getLotArea: () => {
    const vertices = get().lotVertices.map(v => v.position);
    if (vertices.length < 3) return 0;
    let area = 0;
    for (let i = 0; i < vertices.length; i++) {
      const j = (i + 1) % vertices.length;
      area += vertices[i].x * vertices[j].y;
      area -= vertices[j].x * vertices[i].y;
    }
    return Math.abs(area / 2);
  },
});
