import { useState, useCallback, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useCanvasPointer } from '../../hooks/useCanvasPointer';
import { useStore } from '../../store';
import { computeOpeningPlacement, getOpeningWorldPosition } from '../../engine/building/openingPlacer';
import { pointToLineDistance } from '../../engine/geometry/line';
import { DEFAULT_WINDOW_WIDTH, DEFAULT_WINDOW_HEIGHT, DEFAULT_WINDOW_SILL_HEIGHT } from '../../utils/constants';
import type { Point2D, Wall } from '../../types';

export function WindowPlacer2D() {
  const { getWorldPoint } = useCanvasPointer();
  const gl = useThree((s) => s.gl);
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const addOpening = useStore((s) => s.addOpening);

  const activeFloor = floors.find((f) => f.id === activeFloorId);
  const walls = activeFloor?.walls ?? [];
  const openings = activeFloor?.openings ?? [];

  const [hoverInfo, setHoverInfo] = useState<{
    wall: Wall;
    position: Point2D;
    valid: boolean;
  } | null>(null);

  const findNearestWall = useCallback(
    (point: Point2D): Wall | null => {
      let nearest: Wall | null = null;
      let minDist = 0.5;
      for (const wall of walls) {
        const dist = pointToLineDistance(point, { start: wall.start, end: wall.end });
        if (dist < minDist) {
          minDist = dist;
          nearest = wall;
        }
      }
      return nearest;
    },
    [walls]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) {
        setHoverInfo(null);
        return;
      }
      const wall = findNearestWall(worldPoint);
      if (!wall) {
        setHoverInfo(null);
        return;
      }
      const wallOpenings = openings.filter((o) => o.wallId === wall.id);
      const result = computeOpeningPlacement(worldPoint, wall, DEFAULT_WINDOW_WIDTH, wallOpenings);
      const pos = getOpeningWorldPosition(wall, result.positionOnWall);
      setHoverInfo({ wall, position: pos, valid: result.valid });
    },
    [getWorldPoint, findNearestWall, openings]
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0) return;
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) return;
      const wall = findNearestWall(worldPoint);
      if (!wall) return;
      const wallOpenings = openings.filter((o) => o.wallId === wall.id);
      const result = computeOpeningPlacement(worldPoint, wall, DEFAULT_WINDOW_WIDTH, wallOpenings);
      if (result.valid) {
        addOpening(wall.id, 'window', result.positionOnWall, DEFAULT_WINDOW_WIDTH, DEFAULT_WINDOW_HEIGHT, DEFAULT_WINDOW_SILL_HEIGHT, 'double-hung');
      }
    },
    [getWorldPoint, findNearestWall, openings, addOpening]
  );

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerdown', handlePointerDown);
    return () => {
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [gl, handlePointerMove, handlePointerDown]);

  if (!hoverInfo) return null;

  return (
    <group position={[hoverInfo.position.x, 0.03, hoverInfo.position.y]}>
      <mesh>
        <boxGeometry args={[0.25, 0.001, 0.1]} />
        <meshBasicMaterial
          color={hoverInfo.valid ? '#42A5F5' : '#ef4444'}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  );
}
