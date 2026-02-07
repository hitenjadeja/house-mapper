import { useState, useCallback, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useWallDrawing } from '../../hooks/useWallDrawing';
import { useCanvasPointer } from '../../hooks/useCanvasPointer';
import { SnapIndicator } from './SnapIndicator';
import type { Point2D } from '../../types';

export function WallDrawingTool() {
  const { isDrawing, drawingStartPoint, handleClick, cancelDrawing, getSnappedPoint } =
    useWallDrawing();
  const { getWorldPoint } = useCanvasPointer();
  const [cursorPos, setCursorPos] = useState<Point2D | null>(null);
  const [snapResult, setSnapResult] = useState<{ point: Point2D; type: string } | null>(null);
  const gl = useThree((s) => s.gl);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) return;
      const snap = getSnappedPoint(worldPoint, e.shiftKey);
      setCursorPos(snap.point);
      setSnapResult(snap);
    },
    [getWorldPoint, getSnappedPoint]
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (e.button !== 0) return;
      const worldPoint = getWorldPoint(e);
      if (!worldPoint) return;
      handleClick(worldPoint, e.shiftKey);
    },
    [getWorldPoint, handleClick]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelDrawing();
    },
    [cancelDrawing]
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

  return (
    <group>
      {/* Preview line while drawing */}
      {isDrawing && drawingStartPoint && cursorPos && (
        <Line
          points={[
            [drawingStartPoint.x, 0.01, drawingStartPoint.y],
            [cursorPos.x, 0.01, cursorPos.y],
          ]}
          color="#2196F3"
          lineWidth={2}
          dashed
          dashSize={0.2}
          gapSize={0.1}
        />
      )}

      {/* Snap indicator */}
      {snapResult && snapResult.type !== 'grid' && snapResult.type !== 'none' && (
        <SnapIndicator position={snapResult.point} type={snapResult.type} />
      )}

      {/* Cursor indicator */}
      {cursorPos && (
        <mesh position={[cursorPos.x, 0.02, cursorPos.y]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color="#2196F3" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}
