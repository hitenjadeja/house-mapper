import { useCallback, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useStore } from '../../store';
import { WallDrawingTool } from './WallDrawingTool';
import { WallSegment2D } from './WallSegment2D';
import { SnapIndicator } from './SnapIndicator';
import { MeasurementLabel } from './MeasurementLabel';
import { DoorPlacer2D } from './DoorPlacer2D';
import { WindowPlacer2D } from './WindowPlacer2D';
import { OpeningMarker2D } from './OpeningMarker2D';
import { RoomPolygon2D } from './RoomPolygon2D';
import { LotOutline2D } from './LotOutline2D';
import { useCanvasPointer } from '../../hooks/useCanvasPointer';

export function DrawingCanvas2D() {
  const floors = useStore((s) => s.floors);
  const activeFloorId = useStore((s) => s.activeFloorId);
  const activeTool = useStore((s) => s.activeTool);
  const showMeasurements = useStore((s) => s.showMeasurements);
  const setCursorPosition = useStore((s) => s.setCursorPosition);
  const { getWorldPoint } = useCanvasPointer();
  const gl = useThree((s) => s.gl);

  // Track cursor position for StatusBar
  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const point = getWorldPoint(e);
      setCursorPosition(point);
    },
    [getWorldPoint, setCursorPosition]
  );

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointermove', handlePointerMove);
    return () => el.removeEventListener('pointermove', handlePointerMove);
  }, [gl, handlePointerMove]);

  const activeFloor = floors.find((f) => f.id === activeFloorId);
  const walls = activeFloor?.walls ?? [];
  const openings = activeFloor?.openings ?? [];
  const rooms = activeFloor?.rooms ?? [];

  return (
    <group>
      {/* Ground plane for raycasting */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} visible={false}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial />
      </mesh>

      {/* Room fills (render behind walls) */}
      {rooms.map((room) => (
        <RoomPolygon2D key={room.id} room={room} />
      ))}

      {/* Rendered walls */}
      {walls.map((wall) => (
        <WallSegment2D key={wall.id} wall={wall} />
      ))}

      {/* Opening markers */}
      {openings.map((opening) => {
        const wall = walls.find((w) => w.id === opening.wallId);
        if (!wall) return null;
        return <OpeningMarker2D key={opening.id} opening={opening} wall={wall} />;
      })}

      {/* Measurement labels */}
      {showMeasurements &&
        walls.map((wall) => <MeasurementLabel key={`m-${wall.id}`} wall={wall} />)}

      {/* Active drawing tool */}
      {activeTool === 'draw-wall' && <WallDrawingTool />}
      {activeTool === 'place-door' && <DoorPlacer2D />}
      {activeTool === 'place-window' && <WindowPlacer2D />}

      {/* Lot outline (always rendered, manages own visibility) */}
      <LotOutline2D />
    </group>
  );
}
