import type { StateCreator } from 'zustand';
import type { Point2D, Wall, Opening, Room, Floor, EntityId, WallMaterial, OpeningType, DoorStyle, WindowStyle } from '../types';
import { generateId } from '../utils/idGenerator';
import { DEFAULT_WALL_THICKNESS, DEFAULT_WALL_HEIGHT } from '../utils/constants';
import { getRoomColor } from '../utils/colors';

export interface BuildingSlice {
  floors: Floor[];
  activeFloorId: EntityId;

  addFloor: (name: string, level: number) => EntityId;
  removeFloor: (floorId: EntityId) => void;
  setActiveFloor: (floorId: EntityId) => void;
  updateFloor: (floorId: EntityId, updates: Partial<Pick<Floor, 'name' | 'wallHeight'>>) => void;

  addWall: (floorId: EntityId, start: Point2D, end: Point2D) => EntityId;
  updateWall: (wallId: EntityId, updates: Partial<Pick<Wall, 'thickness' | 'height' | 'material'>>) => void;
  removeWall: (wallId: EntityId) => void;

  addOpening: (wallId: EntityId, type: OpeningType, positionOnWall: number, width: number, height: number, sillHeight: number, style: DoorStyle | WindowStyle) => EntityId;
  updateOpening: (openingId: EntityId, updates: Partial<Pick<Opening, 'width' | 'height' | 'sillHeight' | 'style' | 'positionOnWall'>>) => void;
  removeOpening: (openingId: EntityId) => void;

  updateRoom: (roomId: EntityId, updates: Partial<Pick<Room, 'name' | 'floorMaterial' | 'color'>>) => void;
  setRooms: (floorId: EntityId, rooms: Room[]) => void;

  getActiveFloor: () => Floor | undefined;
  getWallsForFloor: (floorId: EntityId) => Wall[];
}

const initialFloorId = generateId();

export const createBuildingSlice: StateCreator<BuildingSlice, [['zustand/immer', never]]> = (set, get) => ({
  floors: [{
    id: initialFloorId,
    name: 'Ground Floor',
    level: 0,
    wallHeight: DEFAULT_WALL_HEIGHT,
    elevation: 0,
    walls: [],
    openings: [],
    rooms: [],
  }],
  activeFloorId: initialFloorId,

  addFloor: (name, level) => {
    const id = generateId();
    set((state) => {
      const maxElevation = state.floors.reduce((max, f) => Math.max(max, f.elevation + f.wallHeight), 0);
      state.floors.push({
        id,
        name,
        level,
        wallHeight: DEFAULT_WALL_HEIGHT,
        elevation: maxElevation,
        walls: [],
        openings: [],
        rooms: [],
      });
    });
    return id;
  },

  removeFloor: (floorId) => set((state) => {
    if (state.floors.length <= 1) return;
    state.floors = state.floors.filter(f => f.id !== floorId);
    if (state.activeFloorId === floorId) {
      state.activeFloorId = state.floors[0].id;
    }
  }),

  setActiveFloor: (floorId) => set((state) => {
    state.activeFloorId = floorId;
  }),

  updateFloor: (floorId, updates) => set((state) => {
    const floor = state.floors.find(f => f.id === floorId);
    if (floor) Object.assign(floor, updates);
  }),

  addWall: (floorId, start, end) => {
    const id = generateId();
    set((state) => {
      const floor = state.floors.find(f => f.id === floorId);
      if (floor) {
        floor.walls.push({
          id,
          floorId,
          start: { ...start },
          end: { ...end },
          thickness: DEFAULT_WALL_THICKNESS,
          height: floor.wallHeight,
          material: 'drywall',
          openings: [],
        });
      }
    });
    return id;
  },

  updateWall: (wallId, updates) => set((state) => {
    for (const floor of state.floors) {
      const wall = floor.walls.find(w => w.id === wallId);
      if (wall) {
        Object.assign(wall, updates);
        break;
      }
    }
  }),

  removeWall: (wallId) => set((state) => {
    for (const floor of state.floors) {
      const idx = floor.walls.findIndex(w => w.id === wallId);
      if (idx !== -1) {
        const wall = floor.walls[idx];
        floor.openings = floor.openings.filter(o => !wall.openings.includes(o.id));
        floor.walls.splice(idx, 1);
        break;
      }
    }
  }),

  addOpening: (wallId, type, positionOnWall, width, height, sillHeight, style) => {
    const id = generateId();
    set((state) => {
      for (const floor of state.floors) {
        const wall = floor.walls.find(w => w.id === wallId);
        if (wall) {
          wall.openings.push(id);
          floor.openings.push({
            id,
            wallId,
            type,
            positionOnWall,
            width,
            height,
            sillHeight,
            style,
          });
          break;
        }
      }
    });
    return id;
  },

  updateOpening: (openingId, updates) => set((state) => {
    for (const floor of state.floors) {
      const opening = floor.openings.find(o => o.id === openingId);
      if (opening) {
        Object.assign(opening, updates);
        break;
      }
    }
  }),

  removeOpening: (openingId) => set((state) => {
    for (const floor of state.floors) {
      const idx = floor.openings.findIndex(o => o.id === openingId);
      if (idx !== -1) {
        floor.openings.splice(idx, 1);
        for (const wall of floor.walls) {
          wall.openings = wall.openings.filter(id => id !== openingId);
        }
        break;
      }
    }
  }),

  updateRoom: (roomId, updates) => set((state) => {
    for (const floor of state.floors) {
      const room = floor.rooms.find(r => r.id === roomId);
      if (room) {
        Object.assign(room, updates);
        break;
      }
    }
  }),

  setRooms: (floorId, rooms) => set((state) => {
    const floor = state.floors.find(f => f.id === floorId);
    if (floor) {
      floor.rooms = rooms;
    }
  }),

  getActiveFloor: () => {
    const state = get();
    return state.floors.find(f => f.id === state.activeFloorId);
  },

  getWallsForFloor: (floorId) => {
    const state = get();
    const floor = state.floors.find(f => f.id === floorId);
    return floor?.walls ?? [];
  },
});
