import { useState, useCallback, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useCanvasPointer } from '../../hooks/useCanvasPointer';
import { useStore } from '../../store';
import { distance } from '../../engine/geometry/point';
import { resolveSnap } from '../../engine/geometry/snap';
import { LOT_BOUNDARY_COLOR } from '../../utils/colors';
import type { Point2D } from '../../types';

export function LotOutline2D() {
  const { getWorldPoint } = useCanvasPointer();
  const gl = useThree((s) => s.gl);
  const lotVertices = useStore((s) => s.lotVertices);
  const addLotVertex = useStore((s) => s.addLotVertex);
  const clearLot = useStore((s) => s.clearLot);
  const activeTool = useStore((s) => s.activeTool);
  const gridSize = useStore((s) => s.gridSize);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);

  const [cursorPos, setCursorPos] = useState<Point2D | null>(null);
  const [isDrawingLot, setIsDrawingLot] = useState(false);
  const [tempVertices, setTempVertices] = useState<Point2D[]>([]);

  const activeFloor = floors.find((f) => f.id === activeFloorId);
  const walls = activeFloor?.walls ?? [];

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (activeTool !== 'draw-lot') return;
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) return;
      const snap = resolveSnap(worldPoint, walls, gridSize, snapToGrid);
      setCursorPos(snap.point);
    },
    [activeTool, getWorldPoint, walls, gridSize, snapToGrid]
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0 || activeTool !== 'draw-lot') return;
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) return;
      const snap = resolveSnap(worldPoint, walls, gridSize, snapToGrid);
      const point = snap.point;

      if (isDrawingLot && tempVertices.length >= 3) {
        // Check if clicking near the first vertex to close
        if (distance(point, tempVertices[0]) < 0.3) {
          // Close the lot
          clearLot();
          for (const v of tempVertices) {
            addLotVertex(v);
          }
          setIsDrawingLot(false);
          setTempVertices([]);
          return;
        }
      }

      setIsDrawingLot(true);
      setTempVertices((prev) => [...prev, point]);
    },
    [activeTool, getWorldPoint, walls, gridSize, snapToGrid, isDrawingLot, tempVertices, clearLot, addLotVertex]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawingLot(false);
        setTempVertices([]);
      }
    },
    []
  );

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gl, handlePointerMove, handlePointerDown, handleKeyDown]);

  const lotPoints = lotVertices.map((v) => v.position);
  const displayVertices = isDrawingLot ? tempVertices : lotPoints;

  return (
    <group>
      {/* Existing lot boundary */}
      {lotPoints.length >= 3 && !isDrawingLot && (
        <Line
          points={[
            ...lotPoints.map((p) => [p.x, 0.01, p.y] as [number, number, number]),
            [lotPoints[0].x, 0.01, lotPoints[0].y],
          ]}
          color={LOT_BOUNDARY_COLOR}
          lineWidth={2}
          dashed
          dashSize={0.3}
          gapSize={0.15}
        />
      )}

      {/* Drawing in progress */}
      {isDrawingLot && tempVertices.length > 0 && (
        <>
          <Line
            points={[
              ...tempVertices.map((p) => [p.x, 0.01, p.y] as [number, number, number]),
              ...(cursorPos ? [[cursorPos.x, 0.01, cursorPos.y] as [number, number, number]] : []),
            ]}
            color={LOT_BOUNDARY_COLOR}
            lineWidth={2}
          />
          {/* First vertex highlight (close target) */}
          {tempVertices.length >= 3 && (
            <mesh position={[tempVertices[0].x, 0.03, tempVertices[0].y]}>
              <ringGeometry args={[0.15, 0.25, 16]} />
              <meshBasicMaterial color={LOT_BOUNDARY_COLOR} transparent opacity={0.5} />
            </mesh>
          )}
        </>
      )}

      {/* Vertex dots */}
      {displayVertices.map((v, i) => (
        <mesh key={i} position={[v.x, 0.02, v.y]}>
          <circleGeometry args={[0.08, 12]} />
          <meshBasicMaterial color={LOT_BOUNDARY_COLOR} />
        </mesh>
      ))}

      {/* Cursor dot */}
      {activeTool === 'draw-lot' && cursorPos && (
        <mesh position={[cursorPos.x, 0.03, cursorPos.y]}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color={LOT_BOUNDARY_COLOR} transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
}
