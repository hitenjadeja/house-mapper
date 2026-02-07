import { useMemo } from 'react';
import * as THREE from 'three';
import type { Room } from '../../types';
import { createFloorSlabShape, getSlabThickness } from '../../engine/extrusion/floorSlabExtruder';

interface FloorSlab3DProps {
  room: Room;
  elevation: number;
}

export function FloorSlab3D({ room, elevation }: FloorSlab3DProps) {
  const geometry = useMemo(() => {
    const shape = createFloorSlabShape(room);
    if (!shape) return null;

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: getSlabThickness(),
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);

    return geo;
  }, [room]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} position={[0, elevation, 0]}>
      <meshStandardMaterial color="#e8e0d8" roughness={0.9} />
    </mesh>
  );
}
