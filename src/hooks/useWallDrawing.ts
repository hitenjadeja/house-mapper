import { useCallback } from 'react';
import { useStore } from '../store';
import { resolveSnap } from '../engine/geometry/snap';
import type { Point2D } from '../types';

export function useWallDrawing() {
  const activeFloorId = useStore((s) => s.activeFloorId);
  const floors = useStore((s) => s.floors);
  const addWall = useStore((s) => s.addWall);
  const isDrawing = useStore((s) => s.isDrawing);
  const drawingStartPoint = useStore((s) => s.drawingStartPoint);
  const setIsDrawing = useStore((s) => s.setIsDrawing);
  const setDrawingStartPoint = useStore((s) => s.setDrawingStartPoint);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const gridSize = useStore((s) => s.gridSize);

  const activeFloor = floors.find((f) => f.id === activeFloorId);
  const walls = activeFloor?.walls ?? [];

  const getSnappedPoint = useCallback(
    (cursor: Point2D, shiftHeld = false) => {
      return resolveSnap(cursor, walls, gridSize, snapToGrid, drawingStartPoint, shiftHeld);
    },
    [walls, gridSize, snapToGrid, drawingStartPoint]
  );

  const handleClick = useCallback(
    (worldPoint: Point2D, shiftHeld = false) => {
      const snap = resolveSnap(worldPoint, walls, gridSize, snapToGrid, drawingStartPoint, shiftHeld);
      const point = snap.point;

      if (!isDrawing) {
        setIsDrawing(true);
        setDrawingStartPoint(point);
      } else if (drawingStartPoint) {
        const dx = point.x - drawingStartPoint.x;
        const dy = point.y - drawingStartPoint.y;
        if (Math.sqrt(dx * dx + dy * dy) > 0.05) {
          addWall(activeFloorId, drawingStartPoint, point);
          setDrawingStartPoint(point);
        }
      }
    },
    [isDrawing, drawingStartPoint, walls, gridSize, snapToGrid, activeFloorId, addWall, setIsDrawing, setDrawingStartPoint]
  );

  const cancelDrawing = useCallback(() => {
    setIsDrawing(false);
    setDrawingStartPoint(null);
  }, [setIsDrawing, setDrawingStartPoint]);

  return {
    isDrawing,
    drawingStartPoint,
    handleClick,
    cancelDrawing,
    getSnappedPoint,
  };
}
