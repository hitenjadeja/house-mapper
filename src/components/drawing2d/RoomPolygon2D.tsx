import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Room } from '../../types';
import { useStore } from '../../store';
import { polygonCentroid } from '../../engine/geometry/polygon';

interface RoomPolygon2DProps {
  room: Room;
}

export function RoomPolygon2D({ room }: RoomPolygon2DProps) {
  const selection = useStore((s) => s.selection);
  const setSelection = useStore((s) => s.setSelection);
  const activeTool = useStore((s) => s.activeTool);

  const isSelected = selection.entityId === room.id;

  const { geometry, centroid } = useMemo(() => {
    if (room.polygon.length < 3) return { geometry: null, centroid: { x: 0, y: 0 } };

    const shape = new THREE.Shape();
    shape.moveTo(room.polygon[0].x, -room.polygon[0].y);
    for (let i = 1; i < room.polygon.length; i++) {
      shape.lineTo(room.polygon[i].x, -room.polygon[i].y);
    }
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape);
    // Rotate from XY to XZ plane
    geo.rotateX(-Math.PI / 2);

    return {
      geometry: geo,
      centroid: polygonCentroid(room.polygon),
    };
  }, [room.polygon]);

  if (!geometry) return null;

  return (
    <group>
      <mesh
        geometry={geometry}
        position={[0, 0.001, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (activeTool === 'select') {
            setSelection({ type: 'room', entityId: room.id });
          }
        }}
      >
        <meshBasicMaterial
          color={room.color}
          transparent
          opacity={isSelected ? 0.5 : 0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Room name label */}
      <Html
        position={[centroid.x, 0.05, centroid.y]}
        center
        style={{ pointerEvents: 'none' }}
      >
        <div className="text-[11px] font-medium text-gray-600 bg-white/80 px-1.5 py-0.5 rounded whitespace-nowrap">
          {room.name}
        </div>
      </Html>
    </group>
  );
}
