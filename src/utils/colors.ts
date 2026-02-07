export const ROOM_COLORS = [
  '#E3F2FD',
  '#F3E5F5',
  '#E8F5E9',
  '#FFF3E0',
  '#FCE4EC',
  '#E0F7FA',
  '#FFF9C4',
  '#F3E5F5',
  '#EFEBE9',
  '#E8EAF6',
];

export const WALL_COLOR = '#4A4A4A';
export const WALL_HOVER_COLOR = '#2196F3';
export const WALL_SELECTED_COLOR = '#1565C0';
export const GRID_COLOR = '#E0E0E0';
export const SNAP_INDICATOR_COLOR = '#FF5722';
export const OPENING_DOOR_COLOR = '#8D6E63';
export const OPENING_WINDOW_COLOR = '#42A5F5';
export const LOT_BOUNDARY_COLOR = '#4CAF50';
export const MEASUREMENT_COLOR = '#757575';

export function getRoomColor(index: number): string {
  return ROOM_COLORS[index % ROOM_COLORS.length];
}
